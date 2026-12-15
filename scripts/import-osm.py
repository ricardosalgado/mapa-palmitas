#!/usr/bin/env python3
"""
Extractor OSM -> GeoJSON por capas.
Mapa Interactivo del Corregimiento San Sebastián de Palmitas (Medellín, Corregimiento 50).

Procedencia:
  * Límite del corregimiento: OpenStreetMap relation 3541284
    -> https://polygons.openstreetmap.fr/get_geojson.py?id=3541284
  * Objetos puntuales/lineales: Overpass API (varios espejos públicos),
    recortados al polígono del corregimiento.
  * Licencia: ODbL 1.0 - (c) colaboradores de OpenStreetMap.

Salida: data/osm/*.geojson (una FeatureCollection por capa) + data/osm/_stats.json
Uso:    python3 scripts/import-osm.py
"""

import json
import os
import subprocess
import sys
import time
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "osm")
BBOX = (6.2520, -75.7280, 6.3830, -75.6460)  # sur, oeste, norte, este (con holgura)
MIRRORS = [
    "https://overpass.kumi.systems/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://overpass.osm.ch/api/interpreter",
    "https://overpass-api.de/api/interpreter",
]
BAD_TOKENS = ("runtime error", "permanently banned", "Query timed out", "bad request")

os.makedirs(OUT, exist_ok=True)


def valid(txt):
    head = txt.lstrip()[:4000].lower()
    return head.startswith("{") and not any(t.lower() in head for t in BAD_TOKENS)


def overpass(query, name, rounds=4):
    path = os.path.join(OUT, "_raw_" + name + ".json")
    if os.path.exists(path):
        txt = open(path, encoding="utf-8").read()
        if valid(txt):
            return json.loads(txt).get("elements", [])
        os.remove(path)
    for rnd in range(rounds):
        for mirror in MIRRORS:
            try:
                subprocess.run(
                    ["curl", "-s", "-m", "150", "-X", "POST", mirror,
                     "--data-urlencode", "data=" + query, "-o", path + ".tmp"],
                    check=True, capture_output=True,
                )
                txt = open(path + ".tmp", encoding="utf-8", errors="replace").read()
            except Exception as exc:  # noqa: BLE001
                print("  ! %s -> %s" % (mirror, exc), file=sys.stderr)
                continue
            if valid(txt):
                os.replace(path + ".tmp", path)
                elems = json.loads(txt).get("elements", [])
                print("  ok %-22s %5d elementos (%s)" % (name, len(elems), mirror.split("/")[2]))
                return elems
        time.sleep(4)
    print("  !! sin datos para %s" % name, file=sys.stderr)
    return []


def point_in_polygon(lon, lat, ring):
    inside, n, j = False, len(ring), len(ring) - 1
    for i in range(n):
        xi, yi = ring[i][0], ring[i][1]
        xj, yj = ring[j][0], ring[j][1]
        if ((yi > lat) != (yj > lat)) and (lon < (xj - xi) * (lat - yi) / ((yj - yi) or 1e-12) + xi):
            inside = not inside
        j = i
    return inside


def load_boundary():
    src = os.path.join(OUT, "_raw_boundary.geojson")
    if not os.path.exists(src) or not open(src, encoding="utf-8").read().startswith("{"):
        subprocess.run([
            "curl", "-s", "-m", "60", "-o", src,
            "https://polygons.openstreetmap.fr/get_geojson.py?id=3541284&params=0",
        ], check=True)
    geom = json.load(open(src, encoding="utf-8"))
    ring = geom["coordinates"][0][0] if geom["type"] == "MultiPolygon" else geom["coordinates"][0]
    return geom, ring


def r6(c):
    return [round(c[0], 6), round(c[1], 6)]


KEEP_PROPS = {
    "name": "nombre", "name:es": "nombre", "description": "descripcion",
    "tourism": "turismo", "historic": "historico", "amenity": "servicio",
    "shop": "comercio", "place": "lugar", "highway": "via", "waterway": "cuerpo_agua",
    "natural": "natural", "leisure": "ocio", "landuse": "uso_suelo", "craft": "oficio",
    "office": "oficina", "healthcare": "salud", "religion": "religion",
    "denomination": "denominacion", "cuisine": "cocina", "phone": "telefono",
    "contact:phone": "telefono", "website": "sitio_web", "opening_hours": "horario",
    "addr:street": "direccion", "addr:housenumber": "numero", "operator": "operador",
    "surface": "superficie", "tracktype": "tipo_pista", "sac_scale": "dificultad",
    "smoothness": "estado", "width": "ancho_m", "ele": "elevacion_m", "length": "longitud_m",
    "heritage": "patrimonio", "boundary": "limite", "admin_level": "nivel_admin",
    "wheelchair": "accesibilidad", "brand": "marca", "ref": "referencia", "lanes": "carriles",
}

POINT_LAYERS = {
    "alojamiento-posadas": [("tourism", {"guest_house", "hotel", "hostel", "cabin", "chalet",
                                         "motel", "camp_site", "apartment", "resort"})],
    "fincas-vocacion-turistica": [("tourism", {"farmstay", "agritourism"}),
                                  ("landuse", {"farmyard", "orchard", "farm", "vineyard"}),
                                  ("craft", {"agricultural", "winery", "cheese"}),
                                  ("leisure", {"nature_reserve"})],
    "patrimonio-historico-cultural": [("historic", None), ("heritage", None),
                                      ("tourism", {"attraction", "museum", "artwork",
                                                   "gallery", "monument"}),
                                      ("amenity", {"place_of_worship", "arts_centre",
                                                   "theatre", "library", "community_centre",
                                                   "grave_yard"})],
    "gastronomia": [("amenity", {"restaurant", "cafe", "bar", "fast_food", "food_court",
                                 "pub", "ice_cream"})],
    "comercio-abastecimiento": [("shop", None),
                                ("amenity", {"marketplace", "fuel", "bank", "atm"})],
    "salud-educacion-servicios": [("amenity", {"school", "college", "kindergarten",
                                               "university", "hospital", "clinic", "doctors",
                                               "pharmacy", "dentist", "veterinary", "police",
                                               "fire_station", "townhall", "post_office",
                                               "drinking_water", "toilets", "shelter"}),
                                  ("healthcare", None), ("office", {"government"})],
    "naturaleza-paisaje": [("natural", {"peak", "waterfall", "spring", "cave_entrance",
                                        "saddle", "cliff", "rock", "tree", "wood"}),
                           ("tourism", {"viewpoint", "picnic_site"}),
                           ("leisure", {"park", "garden"})],
    "veredas-centros-poblados": [("place", {"village", "hamlet", "locality", "neighbourhood",
                                            "farm", "suburb", "town", "isolated_dwelling",
                                            "city_block", "quarter"})],
    "transporte-movilidad": [("highway", {"bus_stop"}), ("railway", {"station", "halt"}),
                             ("aeroway", None)],
}
LINE_LAYERS = {"red-vial-caminos": ("highway",), "hidrografia": ("waterway",)}


def feature(oid, tags, matched, geom):
    props = {"osm_id": oid}
    for k, v in tags.items():
        alias = KEEP_PROPS.get(k)
        if alias and alias not in props:
            props[alias] = v
    props["nombre"] = props.get("nombre") or ("Sin nombre (%s)" % oid)
    props["categoria"] = "%s=%s" % matched
    props["fuente"] = "OpenStreetMap (%s)" % oid
    props["fuente_url"] = "https://www.openstreetmap.org/%s" % oid
    props["estado"] = "verificado_osm"
    props["etiquetas_osm"] = tags
    return {"type": "Feature", "id": oid, "properties": props, "geometry": geom}


def write_layer(name, features):
    fc = {"type": "FeatureCollection", "layer": name, "generator": "scripts/import-osm.py",
          "license": "ODbL 1.0 (c) OpenStreetMap contributors", "features": features}
    with open(os.path.join(OUT, name + ".geojson"), "w", encoding="utf-8") as fh:
        json.dump(fc, fh, ensure_ascii=False, separators=(",", ":"))


def main():
    stats = Counter()
    boundary, ring = load_boundary()
    s, w, n, e = BBOX
    bb = "(%s,%s,%s,%s)" % (s, w, n, e)

    write_layer("limite-corregimiento", [{
        "type": "Feature", "id": "osm/relation/3541284",
        "properties": {
            "nombre": "Corregimiento 50 - San Sebastián de Palmitas",
            "descripcion": "Límite político-administrativo del corregimiento (Decreto 346 de 2000). "
                           "Geometría comunitaria OpenStreetMap, relación 3541284.",
            "fuente": "OpenStreetMap rel 3541284 / Alcaldía de Medellín",
            "fuente_url": "https://www.openstreetmap.org/relation/3541284",
            "categoria": "limite_corregimiento", "estado": "verificado_osm",
        },
        "geometry": boundary,
    }])
    stats["limite-corregimiento"] = 1

    # ---------------- puntos y polígonos de interés (una sola consulta) -----
    pkeys = sorted({k for spec in POINT_LAYERS.values() for k, _ in spec})
    q_points = ('[out:json][timeout:120];nwr[~"^(%s)$"~"."]%s;out center tags;'
                % ("|".join(pkeys), bb))
    elems = overpass(q_points, "points")

    buckets = {name: [] for name in POINT_LAYERS}
    seen = set()
    for el in elems:
        tags = el.get("tags") or {}
        if not tags:
            continue
        oid = "%s/%d" % (el["type"], el["id"])
        if oid in seen:
            continue
        c = None
        if "lat" in el:
            c = (el["lon"], el["lat"])
        elif el.get("center"):
            c = (el["center"]["lon"], el["center"]["lat"])
        if not c or not point_in_polygon(c[0], c[1], ring):
            continue
        geom = None
        if el["type"] == "way" and el.get("geometry"):
            coords = [[r6([g["lon"], g["lat"]]) for g in el["geometry"]]]
            geom = {"type": "Polygon", "coordinates": coords}
        else:
            geom = {"type": "Point", "coordinates": r6(list(c))}
        for name, spec in POINT_LAYERS.items():
            matched = next(((k, tags[k]) for k, vals in spec
                            if k in tags and (vals is None or tags[k] in vals)), None)
            if not matched:
                continue
            seen.add(oid)
            buckets[name].append(feature(oid, tags, matched, geom))
            break

    # ---------------- líneas (vías e hidrografía) ---------------------------
    q_lines = ('[out:json][timeout:150];way[~"^(highway|waterway)$"~"."]%s;out geom tags;' % bb)
    line_elems = overpass(q_lines, "lines")
    lbuckets = {name: [] for name in LINE_LAYERS}
    lseen = {}
    for el in line_elems:
        tags = el.get("tags") or {}
        pts = el.get("geometry")
        if not tags or not pts or len(pts) < 2:
            continue
        coords = [r6([g["lon"], g["lat"]]) for g in pts]
        if not any(point_in_polygon(c[0], c[1], ring) for c in coords):
            continue
        oid = "way/%d" % el["id"]
        name = "red-vial-caminos" if "highway" in tags else "hidrografia"
        if oid in lseen:
            continue
        matched = (name == "red-vial-caminos" and ("highway", tags.get("highway"))
                   or ("waterway", tags.get("waterway")))
        f = feature(oid, tags, matched, {"type": "LineString", "coordinates": coords})
        lseen[oid] = f
        lbuckets[name].append(f)

    # ---------------- relaciones (límites administrativos y rutas) ----------
    q_rel = ('[out:json][timeout:90];rel[~"^(boundary|route|site)$"~"."]%s;out center tags;' % bb)
    rels = overpass(q_rel, "relations")
    rel_feats = []
    for el in rels:
        tags = el.get("tags") or {}
        nm = tags.get("name")
        if not nm or not el.get("center"):
            continue
        kind = tags.get("boundary") or tags.get("route") or tags.get("type") or "relacion"
        rel_feats.append({
            "type": "Feature", "id": "relation/%d" % el["id"],
            "properties": {"nombre": nm, "categoria": kind, "estado": "referencia",
                           "nivel_admin": tags.get("admin_level"),
                           "descripcion": "Relación OSM %d: %s" % (el["id"], nm),
                           "fuente": "OpenStreetMap (relation/%d)" % el["id"],
                           "fuente_url": "https://www.openstreetmap.org/relation/%d" % el["id"],
                           "etiquetas_osm": tags},
            "geometry": {"type": "Point",
                         "coordinates": r6([el["center"]["lon"], el["center"]["lat"]])},
        })
    if rel_feats:
        write_layer("limites-relaciones-osm", rel_feats)
        stats["limites-relaciones-osm"] = len(rel_feats)

    for name, feats in list(buckets.items()) + list(lbuckets.items()):
        write_layer(name, feats)
        stats[name] = len(feats)
    stats["_elementos_consultados"] = len(elems) + len(line_elems) + len(rels)

    with open(os.path.join(OUT, "_stats.json"), "w", encoding="utf-8") as fh:
        json.dump(stats, fh, indent=2, ensure_ascii=False, sort_keys=True)
    print(json.dumps(stats, indent=2, ensure_ascii=False, sort_keys=True))


if __name__ == "__main__":
    main()
