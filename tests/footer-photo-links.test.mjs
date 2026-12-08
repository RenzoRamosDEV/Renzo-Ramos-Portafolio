// Pie de página: bloque de enlaces rastreables a las páginas de fotos y a la licencia (portada y Personal)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderFooter } from '../src/sections/footer.js';

const EXPECTED = [
  { href: '/renzo-ramos-ingeniero-de-software.html', label: 'Foto: ingeniero de software' },
  { href: '/renzo-ramos-ingeniero-inteligencia-artificial-madrid.html', label: 'Foto: ingeniero de IA en Madrid' },
  { href: '/renzo-ramos-junior-ai-engineer-madrid.html', label: 'Foto: Junior AI Engineer' },
  { href: '/licencia-imagenes.html', label: 'Licencia de las imágenes' },
];

const photoNav = markup => markup.match(/<nav class="photos" aria-label="Fotos de Renzo Ramos">([\s\S]*?)<\/nav>/)?.[1];
const anchors = block => [...block.matchAll(/<a\b([^>]*)>([^<]*)<\/a>/g)]
  .map(([, attrs, label]) => ({ attrs, href: attrs.match(/href="([^"]*)"/)?.[1], label: label.trim() }));
const bottomOf = markup => markup.match(/<div class="bottom">([\s\S]*)<\/div>\s*<\/footer>/)?.[1] ?? '';

const variants = [
  { name: 'portada', markup: () => renderFooter() },
  { name: 'personal', markup: () => renderFooter([{ href: 'index.html', label: 'INICIO' }]) },
];

for (const { name, markup } of variants) {
  test(`${name}: el pie lista las 4 páginas de fotos y licencia, en orden`, () => {
    const block = photoNav(markup());
    assert.ok(block, 'falta <nav class="photos" aria-label="Fotos de Renzo Ramos">');
    assert.deepEqual(anchors(block).map(({ href, label }) => ({ href, label })), EXPECTED);
  });

  test(`${name}: el bloque de fotos va dentro de .bottom`, () => {
    assert.ok(photoNav(bottomOf(markup())), 'el bloque debe estar en <div class="bottom">');
  });

  test(`${name}: los enlaces de fotos son rastreables (sin nofollow ni pestaña nueva)`, () => {
    for (const { attrs, href } of anchors(photoNav(markup()) ?? '')) {
      assert.doesNotMatch(attrs, /nofollow/, `${href} no debe llevar nofollow`);
      assert.doesNotMatch(attrs, /target=/, `${href} no debe abrir pestaña nueva`);
    }
  });
}

test('cada enlace de fotos apunta a una página existente en public/', () => {
  for (const { href } of EXPECTED) {
    assert.ok(existsSync(fileURLToPath(new URL(`../public${href}`, import.meta.url))), `no existe public${href}`);
  }
});
