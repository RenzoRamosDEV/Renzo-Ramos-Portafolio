import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const exists = (path) => existsSync(new URL(`../${path}`, import.meta.url));

const CHATBOT_PATTERN = /chatbot|useChat|chat-widget|pf-chat|localhost:8000/i;

test('el backend del chatbot no existe', () => {
  assert.equal(exists('chatbot'), false);
});

for (const file of ['README.md', 'LICENSE', '.gitignore']) {
  test(`${file} no menciona el chatbot`, () => {
    assert.doesNotMatch(read(file), CHATBOT_PATTERN);
  });
}

test('.claude/CLAUDE.md no menciona el chatbot', () => {
  assert.doesNotMatch(read('.claude/CLAUDE.md'), CHATBOT_PATTERN);
});

test('README.md no tiene la sección del asistente de IA', () => {
  assert.doesNotMatch(read('README.md'), /^## Asistente de IA/m);
});

test('LICENSE conserva la excepción de contenido personal', () => {
  const license = read('LICENSE');
  assert.match(license, /Personal content exception: the portfolio texts,/);
  assert.match(license, /are personal content of Renzo Ramos\s+and are NOT covered by this license/);
});

test('README.md conserva la excepción de contenido personal', () => {
  const readme = read('README.md');
  assert.match(readme, /\*\*Excepción — contenido personal\.\*\* Los textos del portfolio, el CV,/);
  assert.match(readme, /son contenido personal de Renzo Ramos y \*\*no\*\* están cubiertos por la licencia MIT/);
});

const RETIRED_PACKAGES = [
  'react',
  'react-dom',
  'framer-motion',
  'lucide-react',
  '@types/react',
  '@types/react-dom',
  '@vitejs/plugin-react',
  'tailwindcss',
  'typescript',
];

test('package.json no declara dependencias retiradas', () => {
  const pkg = JSON.parse(read('package.json'));
  const declared = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const name of RETIRED_PACKAGES) {
    assert.equal(name in declared, false, `${name} sigue declarado`);
  }
});

test('vite.config.ts no registra el plugin de React', () => {
  const config = read('vite.config.ts');
  assert.doesNotMatch(config, /plugin-react/);
  assert.doesNotMatch(config, /\breact\(\)/);
});

test('postcss.config.js conserva autoprefixer sin tailwindcss', () => {
  const config = read('postcss.config.js');
  assert.doesNotMatch(config, /tailwindcss/);
  assert.match(config, /autoprefixer/);
});

for (const file of ['tailwind.config.js', 'tsconfig.app.json', 'tsconfig.node.json']) {
  test(`${file} no existe`, () => {
    assert.equal(exists(file), false);
  });
}

for (const file of ['c.c', 'java.java', 'lua.lua', 'scala.scala', 'info-renzo-md.md']) {
  test(`el fichero raíz ${file} no existe`, () => {
    assert.equal(exists(file), false);
  });
}

test('renzo.md se conserva', () => {
  assert.equal(exists('renzo.md'), true);
});

test('.claude/CLAUDE.md no menciona tecnologías retiradas', () => {
  assert.doesNotMatch(read('.claude/CLAUDE.md'), /react|tailwind|typescript|chatbot/i);
});

test('.claude/CLAUDE.md documenta cada script de package.json', () => {
  const guide = read('.claude/CLAUDE.md');
  const { scripts } = JSON.parse(read('package.json'));
  for (const script of ['dev', 'build', 'preview', 'test', 'images', 'seo:check']) {
    assert.ok(Object.hasOwn(scripts, script), `${script} no existe en package.json`);
    assert.match(guide, new RegExp(`npm (run )?${script}(?![\\w:-])`), `falta npm run ${script}`);
  }
});
