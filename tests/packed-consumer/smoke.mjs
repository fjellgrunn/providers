import assert from 'node:assert/strict';
import { createContext, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PItemAdapter } from '@fjell/providers';

const context = createContext(null);
const cache = { coordinate: { kta: ['person'] } };
function Person() {
  const adapter = PItemAdapter.usePItemAdapter(context, 'People');
  assert.equal(adapter.cache, cache);
  return createElement('span', null, `Alex Rivera — ${adapter.pkTypes.join('/')}`);
}
const html = renderToStaticMarkup(createElement(PItemAdapter.Adapter,
  { name: 'People', cache, context }, createElement(Person)));
assert.equal(html, '<span>Alex Rivera — person</span>');
// A completed server-side render must release the process without a forced exit.
process.stdout.write('PACKED_SMOKE_COMPLETE\n');
