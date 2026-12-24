import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createCache } from '@fjell/cache';
import { createCoordinate } from '@fjell/core';
import { PItemAdapter } from '@fjell/providers';
import { createRegistry } from '@fjell/registry';
import { createContext, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// A nested Core, Cache or Logging can change error identity or browser startup.
const { packages } = JSON.parse(readFileSync(new URL('./package-lock.json', import.meta.url), 'utf8'));
for (const name of ['cache', 'client-api', 'core', 'logging', 'registry']) {
  const path = 'node_modules/@fjell/' + name;
  assert.deepEqual(Object.keys(packages).filter(entry => entry.endsWith(path)), [path]);
}

const key = { kt: 'person', pk: 'alex' };
const at = new Date('2025-01-01T00:00:00.000Z');
const person = { key, name: 'Alex Rivera', events: { created: { at }, updated: { at }, deleted: { at: null } } };
const context = createContext(null);
const explicit = { kt: 'person', pk: 0 };
let reads = 0;
let writes = 0;
const cache = createCache({
  async create(item, options) {
    writes++;
    assert.deepEqual(item, { name: 'Casey' });
    assert.deepEqual(options, { key: explicit });
    return { ...item, key: options.key, events: person.events };
  },
  async get(requestedKey) {
    assert.deepEqual(requestedKey, key);
    reads += 1;
    return person;
  },
}, createCoordinate('person'), createRegistry('cache'), { cacheType: 'memory' });

try {
  const first = await cache.operations.get(key);
  assert.deepEqual(first, person);
  assert.deepEqual(await cache.operations.get(key), first);
  assert.equal(reads, 1);

  let createPerson;
  function Person() {
    const adapter = PItemAdapter.usePItemAdapter(context, 'People');
    assert.equal(adapter.cache, cache);
    createPerson = adapter.create;
    assert.deepEqual(adapter.pkTypes, ['person']);
    return createElement('span', null, `${first.name} — ${adapter.pkTypes.join('/')}`);
  }
  const html = renderToStaticMarkup(createElement(PItemAdapter.Adapter,
    { name: 'People', cache, context }, createElement(Person)));
  assert.equal(html, '<span>Alex Rivera — person</span>');

  const created = await createPerson({ name: 'Casey' }, { key: explicit });
  assert.deepEqual(created.key, explicit);
  assert.deepEqual(await cache.operations.get(explicit), created);
  assert.equal(writes, 1);
  assert.equal(reads, 1);
} finally {
  cache.destroy();
}

// The parent requires this marker AND natural exit after instance cleanup.
process.stdout.write('PACKED_V5_SMOKE_COMPLETE\n');
process.once('beforeExit', () => process.stdout.write('PACKED_V5_BEFORE_EXIT\n'));
