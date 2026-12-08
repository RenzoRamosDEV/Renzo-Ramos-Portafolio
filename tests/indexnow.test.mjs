// IndexNow: extracción de URLs del sitemap, cuerpo del envío, clave publicada y envío que nunca rompe el despliegue
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { INDEXNOW_KEY, INDEXNOW_ENDPOINT, extractUrls, buildPayload, notify } from '../scripts/indexnow.mjs';

const SITE = 'https://portafolio-renzoramos.com';
const PAGES = ['/', '/personal.html', '/renzo-ramos-ingeniero-inteligencia-artificial-madrid.html',
  '/renzo-ramos-ingeniero-de-software.html', '/renzo-ramos-junior-ai-engineer-madrid.html', '/licencia-imagenes.html']
  .map(p => `${SITE}${p}`);

// Sitemap con la misma forma que genera vite/sitemap.js (con <image:loc> que NO deben enviarse)
const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${PAGES.map(loc => `  <url>
    <loc>${loc}</loc>
    <lastmod>2026-12-08</lastmod>
    <image:image>
      <image:loc>${SITE}/img/foto.jpg</image:loc>
    </image:image>
  </url>`).join('\n')}
</urlset>
`;

// Consola falsa para comprobar los mensajes sin ensuciar la salida de los tests
const fakeLog = () => { const lines = { log: [], warn: [] }; return { lines, log: m => lines.log.push(m), warn: m => lines.warn.push(m) }; };
const fakeFetch = response => { const calls = []; const fn = async (url, init) => { calls.push({ url, init }); return typeof response === 'function' ? response() : response; }; fn.calls = calls; return fn; };

test('extractUrls devuelve los <loc> de cada <url> en orden, sin <image:loc>', () => {
  assert.deepEqual(extractUrls(SITEMAP), PAGES);
});

test('extractUrls devuelve [] con XML vacío, sin <url> o no definido', () => {
  assert.deepEqual(extractUrls(''), []);
  assert.deepEqual(extractUrls('<urlset></urlset>'), []);
  assert.deepEqual(extractUrls(undefined), []);
});

test('extractUrls ignora los <loc> que no están dentro de <url> (índice de sitemaps)', () => {
  assert.deepEqual(extractUrls(`<sitemapindex><sitemap><loc>${SITE}/sitemap-2.xml</loc></sitemap></sitemapindex>`), []);
});

test('extractUrls recorta espacios alrededor de la URL', () => {
  assert.deepEqual(extractUrls(`<urlset><url><loc>\n  ${SITE}/  \n</loc></url></urlset>`), [`${SITE}/`]);
});

test('extractUrls con una única <url>', () => {
  assert.deepEqual(extractUrls(`<urlset><url><loc>${SITE}/</loc></url></urlset>`), [`${SITE}/`]);
});

test('buildPayload produce el cuerpo exacto de IndexNow', () => {
  assert.deepEqual(buildPayload(PAGES), {
    host: 'portafolio-renzoramos.com',
    key: INDEXNOW_KEY,
    keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`,
    urlList: PAGES,
  });
});

test('la clave tiene 32 hex en minúscula y coincide con public/<clave>.txt', () => {
  assert.match(INDEXNOW_KEY, /^[0-9a-f]{32}$/);
  const keyFile = fileURLToPath(new URL(`../public/${INDEXNOW_KEY}.txt`, import.meta.url));
  assert.ok(existsSync(keyFile), `falta public/${INDEXNOW_KEY}.txt`);
  assert.equal(readFileSync(keyFile, 'utf8').trim(), INDEXNOW_KEY);
});

test('notify envía un único POST JSON al endpoint de IndexNow', async () => {
  const fetch = fakeFetch({ status: 202 }), out = fakeLog();
  await notify(PAGES, fetch, out);
  assert.equal(INDEXNOW_ENDPOINT, 'https://api.indexnow.org/indexnow');
  assert.equal(fetch.calls.length, 1);
  const [{ url, init }] = fetch.calls;
  assert.equal(url, INDEXNOW_ENDPOINT);
  assert.equal(init.method, 'POST');
  assert.equal(init.headers['Content-Type'], 'application/json; charset=utf-8');
  assert.deepEqual(JSON.parse(init.body), buildPayload(PAGES));
});

for (const status of [200, 202]) {
  test(`notify con ${status} registra éxito con el número de URLs`, async () => {
    const out = fakeLog();
    const ok = await notify(PAGES, fakeFetch({ status }), out);
    assert.equal(ok, true);
    assert.equal(out.lines.warn.length, 0);
    assert.match(out.lines.log.join('\n'), new RegExp(`${status}.*6 URLs|6 URLs.*${status}`));
  });
}

for (const status of [199, 201, 203, 400, 403, 422, 429, 500]) {
  test(`notify con ${status} avisa sin lanzar`, async () => {
    const out = fakeLog();
    const ok = await notify(PAGES, fakeFetch({ status }), out);
    assert.equal(ok, false);
    assert.match(out.lines.warn.join('\n'), new RegExp(String(status)));
  });
}

test('notify con error de red avisa sin lanzar', async () => {
  const out = fakeLog();
  const ok = await notify(PAGES, fakeFetch(() => { throw new Error('ECONNRESET'); }), out);
  assert.equal(ok, false);
  assert.match(out.lines.warn.join('\n'), /ECONNRESET/);
});

test('notify sin URLs no llama a fetch y avisa', async () => {
  const fetch = fakeFetch({ status: 202 }), out = fakeLog();
  const ok = await notify([], fetch, out);
  assert.equal(ok, false);
  assert.equal(fetch.calls.length, 0);
  assert.equal(out.lines.warn.length, 1);
});
