-- Production bootstrap ONLY: tmwrangjwjoyreuevmfq (empty new project).
-- Not an auto-run migration; do not replay against staging or existing roles.
-- Applied through the connector after the initial schema; password is set privately.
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
REVOKE ALL ON public.layers, public.features, public.sources,
  public.taxonomy_terms, public.feature_taxonomies, public.contributions,
  public.activities, public.import_batches FROM PUBLIC, anon, authenticated;
REVOKE ALL ON SEQUENCE public.layers_id_seq, public.features_id_seq,
  public.sources_id_seq, public.taxonomy_terms_id_seq,
  public.feature_taxonomies_id_seq, public.contributions_id_seq,
  public.activities_id_seq, public.import_batches_id_seq
  FROM PUBLIC, anon, authenticated;
-- Defense in depth for Data API; only the server reader has SELECT policies.
ALTER TABLE public.layers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.features ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.taxonomy_terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_taxonomies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_batches ENABLE ROW LEVEL SECURITY;
CREATE POLICY viewer_select ON public.layers FOR SELECT TO palmitas_viewer USING (true);
CREATE POLICY viewer_select ON public.features FOR SELECT TO palmitas_viewer USING (true);
CREATE POLICY viewer_select ON public.sources FOR SELECT TO palmitas_viewer USING (true);
CREATE POLICY viewer_select ON public.taxonomy_terms FOR SELECT TO palmitas_viewer USING (true);
CREATE POLICY viewer_select ON public.feature_taxonomies FOR SELECT TO palmitas_viewer USING (true);
CREATE POLICY viewer_select ON public.contributions FOR SELECT TO palmitas_viewer USING (true);
-- No policies for activities/import_batches; no writes or memberships granted.
COMMIT;
