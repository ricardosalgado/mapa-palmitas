// Local human-review preview only. No real DB, no production API proxy.
// Run after npm run build: node --experimental-strip-types scripts/preview-local.mjs
import http from 'node:http';
import { spawn } from 'node:child_process';
import { GROUPS, RESEARCH } from '../src/lib/catalog.ts';

const port = Number(process.env.PREVIEW_PORT || 3000);
const internalPort = 3101;
const layer = { id: 1, slug: 'demo-local', nombre: 'Demostración local (no inventario real)',
  descripcion: 'Datos sintéticos para revisión de interfaz', grupo: 'territorio', color: '#f0a202',
  geometrias: ['Point'], orden: 1, visiblePorDefecto: true, editable: false, activa: true,
  estadisticas: { total: 1, verificados: 0, porVerificar: 1, aportesPendientes: 0 } };
const feature = { type: 'Feature', id: 1, geometry: { type: 'Point', coordinates: [-75.6942, 6.3265] },
  properties: { feature_id: 1, nombre: 'Lugar de demostración', layer_slug: layer.slug,
    layer_nombre: layer.nombre, layer_color: layer.color, grupo: 'territorio', estado: 'por_verificar',
    descripcion: 'Ejemplo sintético para probar fichas, paneles e Información. No representa un lugar real.',
    vocaciones: [], productos: [], modalidades: [], funciones_red: [] }, anchor: { lon: -75.6942, lat: 6.3265 } };
const stats = { resumen: { capas: 1, objetos: 1, verificados: 0, porVerificar: 1, publicados: 0, fuentes: 0, veredasOficiales: 8 },
  porCapa: [{ slug: layer.slug, nombre: layer.nombre, grupo: 'territorio', total: 1 }],
  porGrupo: [], porEstado: [{ estado: 'por_verificar', total: 1 }], porVereda: [], aportes: [], actividad: [], importaciones: [] };
const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(internalPort)], {
  stdio: 'inherit', env: { ...process.env, SUPABASE_AUTH_URL: '', SUPABASE_AUTH_PUBLISHABLE_KEY: '', PALMITAS_ADMIN_USER_ID: '', DATABASE_URL: 'postgresql://demo:demo@192.0.2.1:5432/unused?sslmode=verify-full' },
});
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://preview.local');
  const json = (status, value) => { res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(value)); };
  if (url.pathname.startsWith('/api/')) {
    if (!['GET', 'HEAD'].includes(req.method)) return json(403, { error: 'Preview de consulta. Sin escrituras.' });
    if (url.pathname === '/api/health') return json(200, { ok: true, demo: true, databaseTested: false });
    if (url.pathname === '/api/layers') return json(200, { capas: [layer], grupos: GROUPS });
    if (url.pathname === '/api/stats') return json(200, stats);
    if (url.pathname === '/api/sources') return json(200, { fuentes: [] });
    if (url.pathname === '/api/research') return json(200, { informe: RESEARCH, estadoActual: { capas: 1, fuentesRegistradas: 0, objetosEnMapa: 1 } });
    if (url.pathname === '/api/features') {
      const query = url.searchParams.get('q');
      if (query) return json(200, { resultados: feature.properties.nombre.toLowerCase().includes(query.toLowerCase()) ? [feature] : [] });
      const filtered = [...url.searchParams.keys()].some(key => ['vereda', 'vocaciones', 'productos', 'modalidades', 'funciones_red'].includes(key));
      return json(200, { capas: { [layer.slug]: { type: 'FeatureCollection', features: filtered ? [] : [feature] } } });
    }
    return json(403, { error: 'Ruta no disponible en esta preview.' });
  }
  // The only proxy destination is a fixed loopback renderer, never user input.
  const upstream = http.request({ hostname: '127.0.0.1', port: internalPort, path: req.url, method: req.method,
    headers: { ...req.headers, 'accept-encoding': 'identity' } }, response => {
    const headers = { ...response.headers };
    if ((headers['content-type'] || '').includes('text/html')) {
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => {
        let html = Buffer.concat(chunks).toString();
        // CSS-generated label does not change React's hydrated DOM tree.
        html = html.replace('</head>', '<style>body::after{content:"PREVIEW · DATOS DEMO";position:fixed;right:4px;bottom:2px;z-index:100;pointer-events:none;background:#102630;color:#a9e8f1;font:10px sans-serif;padding:2px 5px;border-radius:3px}</style></head>');
        delete headers['content-length']; delete headers['content-encoding'];
        res.writeHead(response.statusCode, headers); res.end(html);
      });
    } else { res.writeHead(response.statusCode, headers); response.pipe(res); }
  });
  upstream.on('error', () => { if (!res.headersSent) res.writeHead(503, { 'Content-Type': 'text/plain' }); res.end('Preview iniciando; recarga en unos segundos.'); });
  req.pipe(upstream);
});
server.listen(port, '0.0.0.0', () => console.log(`Preview de revisión en puerto ${port}: datos DEMO; Información → Participar / Datos / Investigación.`));
function stop() { server.close(); child.kill('SIGTERM'); }
process.on('SIGTERM', stop); process.on('SIGINT', stop);
child.on('exit', code => { server.close(); process.exitCode = code ?? 1; });
server.on('error', () => { child.kill('SIGTERM'); process.exitCode = 1; });
