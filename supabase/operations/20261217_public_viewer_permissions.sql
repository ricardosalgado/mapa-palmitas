-- Applied to the existing DEVELOPMENT/STAGING project on 2026-12-17,
-- after explicit owner authorization. Audit record, not an auto-run migration.
-- No password is created here. Never add passwords to this file.
-- The role did not exist at preflight. Do not replay CREATE ROLE blindly.
BEGIN;
CREATE ROLE palmitas_viewer LOGIN NOINHERIT NOSUPERUSER NOCREATEDB
  NOCREATEROLE NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 10;
GRANT CONNECT ON DATABASE postgres TO palmitas_viewer;
GRANT USAGE ON SCHEMA public TO palmitas_viewer;
GRANT SELECT ON public.layers, public.features, public.sources,
  public.taxonomy_terms, public.feature_taxonomies TO palmitas_viewer;
GRANT SELECT (layer_id, estado) ON public.contributions TO palmitas_viewer;
ALTER ROLE palmitas_viewer SET default_transaction_read_only = on;
ALTER ROLE palmitas_viewer SET statement_timeout = '10s';
REVOKE TRUNCATE, REFERENCES, TRIGGER ON public.layers, public.features,
  public.sources, public.taxonomy_terms, public.feature_taxonomies,
  public.contributions, public.activities, public.import_batches
  FROM anon, authenticated;
COMMIT;

-- Post-apply catalog checks confirmed:
-- * role has no elevated privileges, membership inheritance or schema CREATE;
-- * no INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER on the eight app tables;
-- * contributions: SELECT only layer_id and estado (not author/contact/payload);
-- * no SELECT on activities/import_batches;
-- * no remaining table grants to anon/authenticated on these eight tables;
-- * no table-level PUBLIC grants in public;
-- * no executable SECURITY DEFINER functions in public for this role.
-- RLS, data and table definitions were NOT changed.
-- Actual reader login and queries remain untested until password setup.
