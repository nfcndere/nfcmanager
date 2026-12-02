import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const proxyPath = new URL('../src/app/api/site/[...path]/route.ts', import.meta.url);

test('the API proxy targets the configured site and forwards existing endpoint methods only', async () => {
  const source = await readFile(proxyPath, 'utf8');
  assert.match(source, /getSiteApiUrl\(\)/);
  assert.match(source, /Authorization/);
  assert.match(source, /routeMethods\.find/);
  assert.match(source, /Cette route n’est pas disponible dans le proxy/);
  assert.match(source, /Méthode \$\{request\.method\} non disponible/);
  assert.ok(source.includes("{ pattern: /^\\/matches\\/[^/]+$/,"));
  assert.ok(source.includes("{ pattern: /^\\/players\\/[^/]+$/,"));
  assert.ok(source.includes("{ pattern: /^\\/articles\\/[^/]+$/,"));
  assert.ok(source.includes("{ pattern: /^\\/users$/,"));
  assert.ok(source.includes("{ pattern: /^\\/users\\/[^/]+$/,"));
  assert.doesNotMatch(source, /@prisma\/client|PrismaClient/);
});

test('admin data pages call nfcwebsite endpoints through the shared client', async () => {
  const pages = [
    '../src/app/dashboard/page.tsx',
    '../src/app/matchs/page.tsx',
    '../src/app/effectif/page.tsx',
    '../src/app/actualites/page.tsx',
    '../src/app/classement/page.tsx',
  ];
  for (const path of pages) {
    const source = await readFile(new URL(path, import.meta.url), 'utf8');
    assert.match(source, /getSiteData</, `${path} should fetch the site API`);
    assert.doesNotMatch(source, /@prisma\/client|@\/lib\/prisma/, `${path} should not access Prisma directly`);
  }
});
