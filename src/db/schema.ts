import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/** Catálogo de capas temáticas del mapa (permite agregar temas nuevos sin tocar código). */
export const layers = pgTable(
  "layers",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    nombre: text("nombre").notNull(),
    descripcion: text("descripcion"),
    grupo: text("grupo").notNull().default("otros"),
    geometrias: jsonb("geometrias").$type<string[]>().notNull().default(["Point"]),
    color: text("color").notNull().default("#56cfe1"),
    icono: text("icono").notNull().default("circle"),
    orden: integer("orden").notNull().default(100),
    visiblePorDefecto: boolean("visible_por_defecto").notNull().default(false),
    editable: boolean("editable").notNull().default(true),
    fuente: text("fuente"),
    licencia: text("licencia"),
    activa: boolean("activa").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("layers_slug_idx").on(t.slug)],
);

/** Objetos geográficos publicados (una fila = un feature GeoJSON). */
export const features = pgTable(
  "features",
  {
    id: serial("id").primaryKey(),
    layerId: integer("layer_id")
      .notNull()
      .references(() => layers.id, { onDelete: "cascade" }),
    sourceKey: text("source_key"),
    nombre: text("nombre").notNull(),
    descripcion: text("descripcion"),
    categoria: text("categoria"),
    vereda: text("vereda"),
    geometry: jsonb("geometry").$type<Record<string, unknown>>().notNull(),
    properties: jsonb("properties").$type<Record<string, unknown>>().notNull().default({}),
    estado: text("estado").notNull().default("publicado"),
    precision: text("precision").notNull().default("exacta"),
    lon: doublePrecision("lon"),
    lat: doublePrecision("lat"),
    fuente: text("fuente"),
    fuenteUrl: text("fuente_url"),
    aportadoPor: text("aportado_por"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("features_layer_source_idx").on(t.layerId, t.sourceKey),
    index("features_layer_idx").on(t.layerId),
    index("features_estado_idx").on(t.estado),
  ],
);

/** Vocabulario controlado y normalizado para clasificar funciones, vocaciones y actividades. */
export const taxonomyTerms = pgTable(
  "taxonomy_terms",
  {
    id: serial("id").primaryKey(),
    esquema: text("esquema").notNull(),
    codigo: text("codigo").notNull(),
    etiqueta: text("etiqueta").notNull(),
    descripcion: text("descripcion"),
    orden: integer("orden").notNull().default(100),
    activo: boolean("activo").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("taxonomy_terms_scheme_code_idx").on(t.esquema, t.codigo)],
);

/** Relación muchos-a-muchos: cada entidad puede recibir varios términos controlados. */
export const featureTaxonomies = pgTable(
  "feature_taxonomies",
  {
    id: serial("id").primaryKey(),
    featureId: integer("feature_id")
      .notNull()
      .references(() => features.id, { onDelete: "cascade" }),
    termId: integer("term_id")
      .notNull()
      .references(() => taxonomyTerms.id, { onDelete: "cascade" }),
    origen: text("origen").notNull().default("inferido"),
    estadoVerificacion: text("estado_verificacion").notNull().default("no_verificado"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("feature_taxonomies_feature_term_idx").on(t.featureId, t.termId),
    index("feature_taxonomies_term_idx").on(t.termId),
  ],
);

/** Aportes colaborativos pendientes de moderación (núcleo del flujo participativo). */
export const contributions = pgTable(
  "contributions",
  {
    id: serial("id").primaryKey(),
    layerId: integer("layer_id")
      .notNull()
      .references(() => layers.id, { onDelete: "cascade" }),
    tipo: text("tipo").notNull().default("nuevo"),
    nombre: text("nombre").notNull(),
    descripcion: text("descripcion"),
    categoria: text("categoria"),
    geometry: jsonb("geometry").$type<Record<string, unknown>>(),
    properties: jsonb("properties").$type<Record<string, unknown>>().notNull().default({}),
    estado: text("estado").notNull().default("pendiente"),
    autor: text("autor"),
    contacto: text("contacto"),
    precision: text("precision").notNull().default("aproximada"),
    notaModeracion: text("nota_moderacion"),
    revisor: text("revisor"),
    featureId: integer("feature_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (t) => [index("contributions_estado_idx").on(t.estado)],
);

/** Repositorios, geoservicios y documentos aprovechables (resultado de la investigación). */
export const sources = pgTable(
  "sources",
  {
    id: serial("id").primaryKey(),
    nombre: text("nombre").notNull(),
    tipo: text("tipo").notNull().default("dato"),
    url: text("url").notNull(),
    descripcion: text("descripcion"),
    aprovechamiento: text("aprovechamiento"),
    licencia: text("licencia"),
    formato: text("formato"),
    prioridad: integer("prioridad").notNull().default(3),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("sources_url_idx").on(t.url)],
);

/** Bitácora de cargas / sincronizaciones para trazabilidad del dato. */
export const importBatches = pgTable("import_batches", {
  id: serial("id").primaryKey(),
  layerId: integer("layer_id").references(() => layers.id, { onDelete: "cascade" }),
  fuente: text("fuente").notNull(),
  detalle: text("detalle"),
  totalFeatures: integer("total_features").notNull().default(0),
  creados: integer("creados").notNull().default(0),
  actualizados: integer("actualizados").notNull().default(0),
  actor: text("actor").notNull().default("sistema"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Actividad reciente del mapa (auditoría ligera). */
export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  accion: text("accion").notNull(),
  entidad: text("entidad"),
  entidadId: text("entidad_id"),
  detalle: text("detalle"),
  actor: text("actor").notNull().default("sistema"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type LayerRow = typeof layers.$inferSelect;
export type FeatureRow = typeof features.$inferSelect;
export type ContributionRow = typeof contributions.$inferSelect;
export type SourceRow = typeof sources.$inferSelect;
export type ActivityRow = typeof activities.$inferSelect;
export type ImportBatchRow = typeof importBatches.$inferSelect;
