import assert from 'node:assert/strict';
import { createCache } from '@fjell/cache';
import { createCoordinate } from '@fjell/core';
import { PItemAdapter } from '@fjell/providers';
import { createRegistry } from '@fjell/registry';
import { createContext, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const key = { kt: 'person', pk: 'alex' };
const at = new Date('2025-01-01T00:00:00.000Z');
const person = { key, name: 'Alex Rivera', events: { created: { at }, updated: { at }, deleted: { at: null } } };
const context = createContext(null);
let reads = 0;
const cache = createCache({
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

  function Person() {
    const adapter = PItemAdapter.usePItemAdapter(context, 'People');
    assert.equal(adapter.cache, cache);
    assert.deepEqual(adapter.pkTypes, ['person']);
    return createElement('span', null, `${first.name} — ${adapter.pkTypes.join('/')}`);
  }
  const html = renderToStaticMarkup(createElement(PItemAdapter.Adapter,
    { name: 'People', cache, context }, createElement(Person)));
  assert.equal(html, '<span>Alex Rivera — person</span>');
} finally {
  cache.destroy();
}

// The parent requires this marker AND natural exit after instance cleanup.
process.stdout.write('PACKED_V5_SMOKE_COMPLETE\n');
process.once('beforeExit', () => process.stdout.write('PACKED_V5_BEFORE_EXIT\n'));
