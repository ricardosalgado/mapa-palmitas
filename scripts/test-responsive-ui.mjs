// Local browser layout regression with synthetic data. Never contacts tile providers
// or a real database. Start Next on :3000, then provide a local Chromium binary:
// CHROMIUM_EXECUTABLE_PATH=/path/to/chromium node scripts/test-responsive-ui.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

if (!process.env.CHROMIUM_EXECUTABLE_PATH) throw new Error('Set CHROMIUM_EXECUTABLE_PATH to a local Chromium binary');
const origin = 'http://127.0.0.1:3000';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH,
  headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const feature = { type: 'Feature', id: 1, geometry: { type: 'Point', coordinates: [-75.6942, 6.3265] },
  properties: { telefono: '+57 300 000 0000', sitio_web: 'https://example.org/', direccion: 'Dirección sintética', instagram: 'javascript:alert(1)', feature_id: 1, nombre: 'Objeto sintético de prueba con nombre largo', layer_slug: 'prueba', estado: 'por_verificar', vocaciones: [], productos: [], modalidades: [], funciones_red: [] }, anchor: { lon: -75.6942, lat: 6.3265 } };
const layer = { id: 1, slug: 'prueba', nombre: 'Capa sintética', grupo: 'territorio', color: '#f0a202', geometrias: ['Point'], orden: 1, visiblePorDefecto: true,
  estadisticas: { total: 1, verificados: 0, porVerificar: 1, aportesPendientes: 0 } };
const stats = { resumen: { capas: 1, objetos: 1, verificados: 0, porVerificar: 1, publicados: 0, fuentes: 0, veredasOficiales: 0 }, porCapa: [], porGrupo: [], porEstado: [], porVereda: [], aportes: [], actividad: [], importaciones: [] };
try {
  for (const [width, height] of [[360,800],[390,844],[412,915],[768,1024],[844,390],[1440,900]]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      // Worker stays same-origin; all external tiles, DEM and font requests blocked.
      if (url.origin !== origin) return route.abort();
      if (!url.pathname.startsWith('/api/')) return route.continue();
      let body;
      if (url.pathname === '/api/layers') body = { capas: [layer], grupos: [{ id: 'territorio', nombre: 'Territorio', color: '#f0a202', blurb: 'Prueba' }] };
      else if (url.pathname === '/api/features') body = url.searchParams.has('q') ? { resultados: [feature] } : { capas: { prueba: { type: 'FeatureCollection', features: [feature] } } };
      else if (url.pathname === '/api/stats') body = stats;
      else if (url.pathname === '/api/research') body = { informe: { resumen: 'Informe sintético', hallazgos: [], comparativa: [], arquitectura: [], roadmapAgentes: [], gobernanza: [], riesgos: [] }, estadoActual: { capas: 1, fuentesRegistradas: 0, objetosEnMapa: 1 } };
      else if (url.pathname === '/api/sources') body = { fuentes: [] };
      else body = {};
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    });
    await page.goto(origin);
    await page.getByRole('button', { name: 'Capa sintética' }).waitFor({ state: width < 1024 ? 'hidden' : 'visible' });
    await page.locator('.maplibregl-canvas').waitFor();
    const main = page.getByRole('main', { name: 'Mapa interactivo' });
    const noOverflow = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${width}: horizontal overflow`);
    await noOverflow();
    const base = await main.boundingBox();
    assert.ok(base.width >= (width < 1024 ? width - 2 : width - 330));
    if (width < 1024) {
      await page.getByRole('button', { name: 'Capas y filtros', exact: true }).click();
      await page.getByRole('button', { name: 'Capa sintética' }).waitFor({ state: 'visible' });
      assert.ok((await main.boundingBox()).height < base.height);
      assert.ok((await main.boundingBox()).width >= width - 2);
      await page.getByRole('button', { name: 'Ampliar panel', exact: true }).click();
      assert.equal(await page.locator('.mv-map-body').getAttribute('data-sheet'), 'expanded');
      await page.getByRole('button', { name: 'Plegar panel', exact: true }).click();
      assert.equal(await page.locator('.mv-map-body').getAttribute('data-sheet'), 'collapsed');
      assert.equal(await page.getByRole('button', { name: 'Capa sintética' }).isVisible(), false);
      await page.getByRole('button', { name: 'Ampliar panel', exact: true }).click();
      const handle = await page.locator('.mv-filters .mv-sheet-handle').boundingBox();
      await page.mouse.move(handle.x + 50, handle.y + 10);
      await page.mouse.down(); await page.mouse.move(handle.x + 50, handle.y - 60); await page.mouse.up();
      assert.equal(await page.locator('.mv-map-body').getAttribute('data-sheet'), 'expanded');
      // Close through keyboard and restore trigger focus.
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#map-filters').isVisible(), false);
      assert.equal(await page.getByRole('button', { name: 'Capas y filtros', exact: true }).evaluate(el => el === document.activeElement), true);
    }
    // Community requests start in the map; links do not send or store a proposal.
    await page.getByRole('button', { name: 'Información', exact: true }).click();
    const community = page.getByRole('region', { name: 'Participar en Mapa vivo', exact: true });
    await community.waitFor();
    assert.equal(await community.locator('a[href^="mailto:"],a[href*="wa.me"]').count(), 0);
    await community.getByRole('button', { name: 'Revisar borrador (sin enviar)', exact: true }).click();
    await community.getByText('Escribe tu nombre.', { exact: true }).waitFor();
    await community.getByLabel('Nombre (obligatorio)', { exact: true }).fill('Persona de prueba');
    await community.getByLabel('Aporte (obligatorio)', { exact: true }).fill('Un aporte sintético para revisión.');
    await community.getByRole('button', { name: 'Revisar borrador (sin enviar)', exact: true }).click();
    await community.getByText('Borrador válido. No se ha enviado ni guardado ningún aporte.', { exact: true }).waitFor();
    await community.getByRole('button', { name: 'Ubicar punto en el mapa', exact: true }).click();
    const pickingRect = await main.boundingBox();
    await page.mouse.click(pickingRect.x + pickingRect.width * 0.45, pickingRect.y + pickingRect.height * 0.45);
    await community.getByRole('button', { name: 'Ubicar punto en el mapa', exact: true }).waitFor();
    assert.match(await community.getByLabel('Coordenadas (opcional)', { exact: true }).inputValue(), /^-?\d+\.\d{6}, -?\d+\.\d{6}$/);
    await noOverflow();
    const tablist = page.getByRole('tablist', { name: 'Secciones de información' });
    const beforeTabs = await main.boundingBox();
    const sheetBefore = await page.locator('.mv-map-body').getAttribute('data-sheet');
    const cameraBefore = await page.locator('.mv-map-coordinates').textContent();
    await tablist.getByRole('tab', { name: 'Participar', exact: true }).focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.getByRole('tab', { name: 'Datos', exact: true }).getAttribute('aria-selected'), 'true');
    await page.keyboard.press('End');
    assert.equal(await page.getByRole('tab', { name: 'Investigación', exact: true }).getAttribute('aria-selected'), 'true');
    await page.getByText('Informe sintético', { exact: true }).waitFor();
    await page.keyboard.press('Home');
    assert.equal(await page.getByRole('tab', { name: 'Participar', exact: true }).getAttribute('aria-selected'), 'true');
    assert.deepEqual(await main.boundingBox(), beforeTabs);
    assert.equal(await page.locator('.mv-map-body').getAttribute('data-sheet'), sheetBefore);
    assert.equal(await page.locator('.mv-map-coordinates').textContent(), cameraBefore);
    await noOverflow();
    if (process.env.UI_SCREENSHOT_DIR) await page.screenshot({ path: `${process.env.UI_SCREENSHOT_DIR}/information-${width}x${height}.png` });
    await page.keyboard.press('Escape');
    assert.equal(await page.getByRole('button', { name: 'Información', exact: true }).getAttribute('aria-expanded'), 'false');
    assert.equal(await page.getByRole('button', { name: 'Información', exact: true }).evaluate(el => el === document.activeElement), true);
    // Search opens detail, replacing filters on mobile; long text cannot widen it.
    await page.getByRole('textbox', { name: 'Buscar en el mapa' }).fill('Objeto');
    await page.getByRole('button', { name: /Objeto sintético de prueba/ }).click();
    await page.locator('.mv-details').waitFor();
    const contact = page.getByRole('region', { name: 'Contacto público del lugar', exact: true });
    assert.equal(await contact.getByRole('link', { name: '+57 300 000 0000', exact: true }).getAttribute('href'), 'tel:+573000000000');
    assert.equal(await contact.getByRole('link', { name: 'https://example.org/', exact: true }).getAttribute('href'), 'https://example.org/');
    assert.equal(await contact.getByText('Dirección sintética', { exact: true }).count(), 1);
    assert.equal(await contact.locator('a[href^="javascript:"]').count(), 0);
    if (width < 1024) {
      assert.equal(await page.locator('#map-filters').isVisible(), false);
      assert.equal(await page.locator('.mv-details .mv-sheet-controls').isVisible(), true);
    }
    await noOverflow();
    // Attribution control remains inside map rectangle above, not beneath, the sheet.
    const attribution = await page.locator('.maplibregl-ctrl-attrib').boundingBox();
    const mapRect = await main.boundingBox();
    assert.ok(attribution && attribution.y + attribution.height <= mapRect.y + mapRect.height + 1);
    if (process.env.UI_SCREENSHOT_DIR) await page.screenshot({ path: `${process.env.UI_SCREENSHOT_DIR}/${width}x${height}.png` });
    assert.deepEqual(errors, [], `${width}: browser errors`);
    await context.close();
    console.log(`PASS ${width}x${height}: layout, panels, search/detail, attribution, browser errors`);
  }
} finally { await browser.close(); }
