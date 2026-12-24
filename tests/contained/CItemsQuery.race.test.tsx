import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { CItemsQuery } from '../../src/contained/CItemsQuery.js';
import type { AItem, CItemAdapter, CItems } from '../../src/index.js';
import type { AllOperationResult, Item } from '@fjell/types';

type Child = Item<'child', 'parent', 'owner'>;
type Context = CItems.ContextType<Child, 'child', 'parent', 'owner'>;
type Adapter = CItemAdapter.ContextType<Child, 'child', 'parent', 'owner'>;
type Parent = AItem.ContextType<Item<'parent', 'owner'>, 'parent', 'owner'>;

function page(id: number, offset = 0, empty = false): AllOperationResult<Child> {
  return {
    items: empty ? [] : [{
      key: { kt: 'child', pk: 0, loc: [{ kt: 'parent', lk: id }, { kt: 'owner', lk: 4 }] },
      events: { created: { at: new Date(0) }, updated: { at: new Date(0) }, deleted: { at: null } }
    }],
    metadata: { returned: empty ? 0 : 1, total: empty ? 0 : 7, hasMore: !empty, offset, limit: 1 }
  };
}

function deferred() {
  let resolve!: (result: ReturnType<typeof page>) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<ReturnType<typeof page>>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

function fixture() {
  const adapter = React.createContext<Adapter | undefined>(void 0);
  const parent = React.createContext<Parent | undefined>(void 0);
  const context = React.createContext<Context | undefined>(void 0);
  const requests: ReturnType<typeof deferred>[] = [];
  const listeners: (() => void)[] = [];
  const unsubscribe = vi.fn();
  const cache: Partial<NonNullable<Adapter['cache']>> = {
    subscribe: notify => {
      listeners.push(() => notify({ type: 'query_invalidated', timestamp: 0, source: 'operation', invalidatedQueries: [], reason: 'manual' }));
      return { id: 'query', unsubscribe, isActive: () => true, getOptions: () => ({}) };
    }
  };
  const all = vi.fn(() => {
    const next = deferred();
    requests.push(next);
    return next.promise;
  });
  const source: Partial<Adapter> = { pkTypes: ['child', 'parent', 'owner'], cache: cache as Adapter['cache'], all };
  const seen: Context[] = [];
  function Probe() {
    seen.push(React.useContext(context)!);
    return null;
  }
  function tree(id: number | null, offset = 0, filter = 'active', owner = 4) {
    const locations = id === null ? null : [{ kt: 'parent', lk: id }, { kt: 'owner', lk: owner }];
    return (
      <adapter.Provider value={source as Adapter}>
        <parent.Provider value={{ locations, item: null } as Parent}>
          <CItemsQuery name="query" adapter={adapter} parent={parent} context={context}
            parentContextName="parent" contextName="children"
            query={{ compoundCondition: { compoundType: 'AND',
              conditions: [{ column: 'state', operator: '==', value: filter }] } }} allOptions={{ limit: 1, offset }}>
            <Probe />
          </CItemsQuery>
        </parent.Provider>
      </adapter.Provider>
    );
  }
  return { tree, seen, requests, listeners, all, unsubscribe, current: () => seen[seen.length - 1] };
}

afterEach(cleanup);

describe('CItemsQuery request ownership', () => {
  it('isolates StrictMode remounts and a return to the original parent', async () => {
    const f = fixture();
    const tree = (id: number) => <React.StrictMode>{f.tree(id)}</React.StrictMode>;
    const app = render(tree(0));
    const initial = f.requests.slice();
    app.rerender(tree(2));
    const middle = f.requests.at(-1)!;
    app.rerender(tree(0));
    const latest = f.requests.at(-1)!;
    expect(latest).not.toBe(initial.at(-1));
    await act(async () => {
      middle.resolve(page(2));
      initial.forEach(r => r.resolve(page(0, 4)));
    });
    expect(f.current()).toMatchObject({ items: [], isLoading: true });
    expect(f.current().metadata).toBeUndefined();
    await act(async () => latest.resolve(page(0, 0)));
    expect(f.current()).toMatchObject({ ...page(0), isLoading: false });
    expect(f.current().error).toBeUndefined();
  });

  it('exposes a non-Error failure and can recover through a refresh', async () => {
    const f = fixture();
    render(f.tree(2));
    await act(async () => f.requests[0].reject('offline'));
    expect(f.current().error).toMatchObject({ message: 'Failed to load items', cause: 'offline' });
    act(() => { f.listeners[0](); });
    await act(async () => f.requests[1].resolve(page(2)));
    expect(f.current().error).toBeUndefined();
    expect(f.current()).toMatchObject({ ...page(2), isLoading: false });
  });

  it.each(['success', 'failure'])('ignores an obsolete initial %s and masks old rows before effects', async outcome => {
    const f = fixture();
    const app = render(f.tree(1));
    await act(async () => f.requests[0].resolve(page(1)));
    const old = f.current();
    const start = f.seen.length;
    app.rerender(f.tree(2));
    expect(f.seen.slice(start).every(row => row.items.length === 0 && !row.metadata && row.isLoading)).toBe(true);
    app.rerender(f.tree(3));
    await act(async () => f.requests[2].resolve(page(3, 6)));
    await act(async () => {
      if (outcome === 'success') f.requests[1].resolve(page(2));
      else f.requests[1].reject(new Error('old'));
    });
    expect(f.current()).toMatchObject({ isLoading: false, ...page(3, 6) });
    expect(f.current().error).toBeUndefined();
    await act(async () => { await old.retry?.(); f.listeners[0](); });
    expect(f.all).toHaveBeenCalledTimes(3);
  });

  it('separates a pending request, a failed load, retry and a legitimate empty result', async () => {
    const f = fixture();
    render(f.tree(0));
    expect(f.current().isLoading).toBe(true);
    const problem = new Error('offline');
    await act(async () => f.requests[0].reject(problem));
    expect(f.current()).toMatchObject({ items: [], isLoading: false, error: problem });
    expect(f.current().metadata).toBeUndefined();
    act(() => { void f.current().retry!(); });
    expect(f.current().isLoading).toBe(true);
    expect(f.current().error).toBeUndefined();
    await act(async () => f.requests[1].resolve(page(0, 0, true)));
    expect(f.current()).toMatchObject({ ...page(0, 0, true), isLoading: false });
    expect(f.current().error).toBeUndefined();
  });

  it('handles a pending refresh, overlapping invalidations, manual reads and a current refresh failure', async () => {
    const f = fixture();
    render(f.tree(2));
    const invalidate = f.listeners[0];
    await act(async () => f.requests[0].resolve(page(2)));
    act(() => { invalidate(); invalidate(); });
    await act(async () => f.requests[1].reject(new Error('old invalidation')));
    expect(f.current().isLoading).toBe(true);
    expect(f.current().error).toBeUndefined();
    await act(async () => f.requests[2].resolve(page(2, 1)));
    act(() => { void f.current().all(); invalidate(); });
    await act(async () => f.requests[4].resolve(page(2, 2)));
    await act(async () => f.requests[3].resolve(page(2, 3)));
    expect(f.current()).toMatchObject({ ...page(2, 2), isLoading: false });
    act(() => { invalidate(); });
    const problem = new Error('refresh failed');
    await act(async () => f.requests[5].reject(problem));
    expect(f.current()).toMatchObject({ ...page(2, 2), error: problem, isLoading: false });
  });

  it('invalidates on query, options and the complete parent path, including a missing parent', async () => {
    const f = fixture();
    const app = render(f.tree(0));
    app.rerender(f.tree(0));
    expect(f.requests).toHaveLength(1);
    act(() => { f.listeners[0](); });
    app.rerender(f.tree(0, 1));
    app.rerender(f.tree(0, 1, 'archived'));
    app.rerender(f.tree(0, 1, 'archived', 0));
    expect(f.requests).toHaveLength(5);
    await act(async () => {
      for (const request of f.requests.slice(0, 4)) request.resolve(page(0, 4));
    });
    expect(f.current()).toMatchObject({ items: [], isLoading: true });
    app.rerender(f.tree(null));
    await act(async () => f.requests[4].reject(new Error('no longer relevant')));
    expect(f.current()).toMatchObject({ items: [], isLoading: false });
    expect(f.current().error).toBeUndefined();
    expect(f.current().metadata).toBeUndefined();
    expect(f.unsubscribe).toHaveBeenCalledTimes(4);
  });

  it('unsubscribes and ignores a pending refresh after unmount', async () => {
    const f = fixture();
    const app = render(f.tree(2));
    act(() => { f.listeners[0](); });
    app.unmount();
    expect(f.unsubscribe).toHaveBeenCalledTimes(1);
    const count = f.seen.length;
    await act(async () => {
      f.requests[0].resolve(page(2));
      f.requests[1].reject(new Error('unmounted'));
      f.listeners[0]();
    });
    expect(f.seen).toHaveLength(count);
    expect(f.requests).toHaveLength(2);
  });
});
