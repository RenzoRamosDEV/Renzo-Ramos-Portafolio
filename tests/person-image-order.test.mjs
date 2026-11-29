// JSON-LD de la portada: la foto de identidad (coche, mecha de color) debe ser la primera
// imagen de la entidad Person, para que los buscadores/IA la asocien como principal.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { homeJsonLd } from '../vite/structured-data.js';

const graph = JSON.parse(homeJsonLd({ lastModified: '2026-01-01' }).match(/<script[^>]*>([\s\S]*?)<\/script>/)[1])['@graph'];
const person = graph.find(e => e['@type'] === 'Person');

test('la primera imagen de Person es la foto de identidad (renzo-ramos-ingeniero-de-software.jpg)', () => {
  assert.match(person.image[0].contentUrl, /img\/renzo-ramos-ingeniero-de-software\.jpg$/);
});

test('las otras fotos de Person se conservan, sin duplicados', () => {
  const urls = person.image.map(i => i.contentUrl);
  assert.equal(new Set(urls).size, urls.length, 'no debe haber contentUrl duplicados');
  assert.equal(urls.length, 4, 'deben seguir siendo 4 imágenes');
});
