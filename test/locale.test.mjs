/**
 * English client localization: keep the zh/en dictionaries in sync and make sure
 * every literal `t('key')` used by the UI exists in both languages.
 *
 * The client is a browser module, so the dictionaries are read from source text
 * instead of importing the file.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const client = readFileSync(new URL('../client.js', import.meta.url), 'utf8');

/** Extract a `const <name> = { ... };` dictionary and its top-level keys. */
function dictionaryKeys(name) {
  const start = client.indexOf(`const ${name} = {`);
  assert.ok(start >= 0, `client.js should define the ${name} dictionary`);
  const end = client.indexOf('\n    };', start);
  assert.ok(end > start, `client.js should close the ${name} dictionary`);
  const body = client.slice(start, end);
  return new Set([...body.matchAll(/^\s{6}([A-Za-z0-9_]+):/gm)].map((match) => match[1]));
}

const zh = dictionaryKeys('zh');
const en = dictionaryKeys('en');

test('zh and en dictionaries define the same keys', () => {
  assert.deepEqual([...en].sort(), [...zh].sort());
});

test('every literal t() key exists in both dictionaries', () => {
  const used = new Set([...client.matchAll(/\bt\('([^']+)'/g)].map((match) => match[1]));
  assert.ok(used.size > 0, 'client.js should call t() with literal keys');
  const missingZh = [...used].filter((key) => !zh.has(key));
  const missingEn = [...used].filter((key) => !en.has(key));
  assert.deepEqual(missingZh, [], `keys missing from zh: ${missingZh.join(', ')}`);
  assert.deepEqual(missingEn, [], `keys missing from en: ${missingEn.join(', ')}`);
});
