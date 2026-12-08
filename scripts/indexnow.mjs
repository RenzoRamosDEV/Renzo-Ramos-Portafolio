// IndexNow: avisa a Bing (y al resto de buscadores IndexNow) de todas las páginas del sitemap generado.
// Se ejecuta en GitHub Actions después de desplegar. Nunca hace fallar el despliegue: ante cualquier problema
// avisa y termina con código 0. La clave es pública por diseño y se sirve en public/<clave>.txt.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const HOST = 'portafolio-renzoramos.com';
export const INDEXNOW_KEY = 'a37165e7c2285e9afd65124e08ddd3ed';
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const ACCEPTED = [200, 202];
const SITEMAP = fileURLToPath(new URL('../dist/sitemap.xml', import.meta.url));

// <loc> de cada <url> (las <image:loc> no son páginas y no se envían)
export const extractUrls = xml =>
  [...String(xml).matchAll(/<url>[\s\S]*?<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc.trim());

export const buildPayload = urls => ({
  host: HOST,
  key: INDEXNOW_KEY,
  keyLocation: `https://${HOST}/${INDEXNOW_KEY}.txt`,
  urlList: urls,
});

// Devuelve true si IndexNow aceptó el envío. Nunca lanza.
export async function notify(urls, fetchImpl = fetch, out = console) {
  if (!urls.length) { out.warn('IndexNow: el sitemap no tiene URLs; no se envía nada.'); return false; }
  try {
    const res = await fetchImpl(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(buildPayload(urls)),
    });
    if (ACCEPTED.includes(res.status)) { out.log(`IndexNow: ${res.status}, ${urls.length} URLs enviadas.`); return true; }
    out.warn(`IndexNow: respuesta ${res.status}; no se ha aceptado el envío.`);
  } catch (err) {
    out.warn(`IndexNow: error de red (${err.message}).`);
  }
  return false;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!existsSync(SITEMAP)) console.warn(`IndexNow: no existe ${SITEMAP}; no se envía nada.`);
  else await notify(extractUrls(readFileSync(SITEMAP, 'utf8')));
  process.exit(0);
}
