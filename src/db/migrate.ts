import { sql } from "drizzle-orm";
import { db } from "@/db";

/**
 * DDL idempotente para inicialización en runtime. Las definiciones tipadas
 * viven en src/db/schema.ts; los cambios en tablas existentes requieren una
 * migración SQL explícita, ya que CREATE TABLE IF NOT EXISTS no altera columnas.
 */
export async function ensureSchema(): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS layers (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL,
      nombre TEXT NOT NULL,
      descripcion TEXT,
      grupo TEXT NOT NULL DEFAULT 'otros',
      geometrias JSONB NOT NULL DEFAULT '["Point"]'::jsonb,
      color TEXT NOT NULL DEFAULT '#56cfe1',
      icono TEXT NOT NULL DEFAULT 'circle',
      orden INTEGER NOT NULL DEFAULT 100,
      visible_por_defecto BOOLEAN NOT NULL DEFAULT FALSE,
      editable BOOLEAN NOT NULL DEFAULT TRUE,
      fuente TEXT,
      licencia TEXT,
      activa BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS layers_slug_idx ON layers (slug);

    CREATE TABLE IF NOT EXISTS features (
      id SERIAL PRIMARY KEY,
      layer_id INTEGER NOT NULL REFERENCES layers(id) ON DELETE CASCADE,
      source_key TEXT,
      nombre TEXT NOT NULL,
      descripcion TEXT,
      categoria TEXT,
      vereda TEXT,
      geometry JSONB NOT NULL,
      properties JSONB NOT NULL DEFAULT '{}'::jsonb,
      estado TEXT NOT NULL DEFAULT 'publicado',
      precision TEXT NOT NULL DEFAULT 'exacta',
      lon DOUBLE PRECISION,
      lat DOUBLE PRECISION,
      fuente TEXT,
      fuente_url TEXT,
      aportado_por TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS features_layer_source_idx ON features (layer_id, source_key);
    CREATE INDEX IF NOT EXISTS features_layer_idx ON features (layer_id);
    CREATE INDEX IF NOT EXISTS features_estado_idx ON features (estado);

    CREATE TABLE IF NOT EXISTS taxonomy_terms (
      id SERIAL PRIMARY KEY,
      esquema TEXT NOT NULL,
      codigo TEXT NOT NULL,
      etiqueta TEXT NOT NULL,
      descripcion TEXT,
      orden INTEGER NOT NULL DEFAULT 100,
      activo BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS taxonomy_terms_scheme_code_idx ON taxonomy_terms (esquema, codigo);

    CREATE TABLE IF NOT EXISTS feature_taxonomies (
      id SERIAL PRIMARY KEY,
      feature_id INTEGER NOT NULL REFERENCES features(id) ON DELETE CASCADE,
      term_id INTEGER NOT NULL REFERENCES taxonomy_terms(id) ON DELETE CASCADE,
      origen TEXT NOT NULL DEFAULT 'inferido',
      estado_verificacion TEXT NOT NULL DEFAULT 'no_verificado',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS feature_taxonomies_feature_term_idx ON feature_taxonomies (feature_id, term_id);
    CREATE INDEX IF NOT EXISTS feature_taxonomies_term_idx ON feature_taxonomies (term_id);

    CREATE TABLE IF NOT EXISTS contributions (
      id SERIAL PRIMARY KEY,
      layer_id INTEGER NOT NULL REFERENCES layers(id) ON DELETE CASCADE,
      tipo TEXT NOT NULL DEFAULT 'nuevo',
      nombre TEXT NOT NULL,
      descripcion TEXT,
      categoria TEXT,
      geometry JSONB,
      properties JSONB NOT NULL DEFAULT '{}'::jsonb,
      estado TEXT NOT NULL DEFAULT 'pendiente',
      autor TEXT,
      contacto TEXT,
      precision TEXT NOT NULL DEFAULT 'aproximada',
      nota_moderacion TEXT,
      revisor TEXT,
      feature_id INTEGER,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      resolved_at TIMESTAMPTZ
    );
    CREATE INDEX IF NOT EXISTS contributions_estado_idx ON contributions (estado);

    CREATE TABLE IF NOT EXISTS sources (
      id SERIAL PRIMARY KEY,
      nombre TEXT NOT NULL,
      tipo TEXT NOT NULL DEFAULT 'dato',
      url TEXT NOT NULL,
      descripcion TEXT,
      aprovechamiento TEXT,
      licencia TEXT,
      formato TEXT,
      prioridad INTEGER NOT NULL DEFAULT 3,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS sources_url_idx ON sources (url);

    CREATE TABLE IF NOT EXISTS import_batches (
      id SERIAL PRIMARY KEY,
      layer_id INTEGER REFERENCES layers(id) ON DELETE CASCADE,
      fuente TEXT NOT NULL,
      detalle TEXT,
      total_features INTEGER NOT NULL DEFAULT 0,
      creados INTEGER NOT NULL DEFAULT 0,
      actualizados INTEGER NOT NULL DEFAULT 0,
      actor TEXT NOT NULL DEFAULT 'sistema',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS activities (
      id SERIAL PRIMARY KEY,
      accion TEXT NOT NULL,
      entidad TEXT,
      entidad_id TEXT,
      detalle TEXT,
      actor TEXT NOT NULL DEFAULT 'sistema',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}
