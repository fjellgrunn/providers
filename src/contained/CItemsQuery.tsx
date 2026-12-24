
import { AllOptions, Item, ItemQuery, PaginationMetadata } from "@fjell/types";
import { abbrevLKA, abbrevQuery } from "@fjell/core";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useCItemAdapter } from "./CItemAdapter.js";

import LibLogger from "../logger.js";
import { createStableHash } from '../utils.js';
import * as AItem from "../AItem.js";
import * as CItemAdapter from "./CItemAdapter.js";
import * as CItems from "./CItems.js";
import { CItemsProvider } from "./CItemsProvider.js";

const logger = LibLogger.get('CItemsQuery');

export const CItemsQuery = <
  V extends Item<S, L1, L2, L3, L4, L5>,
  S extends string,
  L1 extends string = never,
  L2 extends string = never,
  L3 extends string = never,
  L4 extends string = never,
  L5 extends string = never,
  Parent extends Pick<AItem.ContextType<Item<L1, L2, L3, L4, L5>, L1, L2, L3, L4, L5>, 'item' | 'locations'> =
    AItem.ContextType<Item<L1, L2, L3, L4, L5>, L1, L2, L3, L4, L5>
>(
    {
      name,
      adapter,
      children = (<></>),
      context,
      contextName,
      parent,
      parentContextName,
      query = {},
      renderEach,
      allOptions,
    }: {
    name: string;
    adapter: CItemAdapter.Context<V, S, L1, L2, L3, L4, L5>;
    children?: React.ReactNode;
    context: CItems.Context<V, S, L1, L2, L3, L4, L5>;
    contextName: string;
    query?: ItemQuery;
    parent: React.Context<Parent | undefined>;
    parentContextName: string;
    renderEach?: (item: V) => React.ReactNode;
    allOptions?: AllOptions;
  }
  ) => {

  // Since we pass this to the actions constructor, don't destructure it yet
  const adapterContext = useCItemAdapter<V, S, L1, L2, L3, L4, L5>(adapter, contextName);

  // Destructure the values we need to define functions.
  const {
    all: allItems,
    one: oneItem,
    cache,
  } = useMemo(() => adapterContext, [adapterContext]);

  const parentContext = AItem.useAItem<Item<L1, L2, L3, L4, L5>, L1, L2, L3, L4, L5, never, Parent>(parent, parentContextName);

  const {
    locations: parentLocations,
  } = useMemo(() => parentContext, [parentContext]);

  const queryString = createStableHash(query);
  const optionsString = createStableHash(allOptions);
  const locationsString = createStableHash(parentLocations);

  // Equal inputs from a re-render share a scope. A -> B -> A gets a new scope,
  // even if a request from the first visit to A is still pending.
  const scope = useMemo(() => ({
    query, allOptions, parentLocations, allItems, cache, name
  }), [queryString, optionsString, locationsString, allItems, cache, name]);
  const active = React.useRef<{ scope: typeof scope; generation: number } | null>(null);
  const [snapshot, setSnapshot] = useState<{
    scope: typeof scope;
    items: V[];
    metadata?: PaginationMetadata;
    isLoading: boolean;
    error?: Error;
  }>();
  // Effects run after render. Never expose a previous owner's snapshot in the meantime.
  const current = snapshot?.scope === scope ? snapshot : void 0;

  const read = useCallback(async (reason: 'initial' | 'refresh' | 'all') => {
    const owner = active.current;
    if (!owner || owner.scope !== scope || !scope.parentLocations) return null;
    const generation = ++owner.generation;
    const isCurrent = () => active.current === owner && owner.generation === generation;
    setSnapshot(previous => ({
      scope,
      items: previous?.scope === scope ? previous.items : [],
      metadata: previous?.scope === scope ? previous.metadata : void 0,
      isLoading: true
    }));
    try {
      const result = await scope.allItems(scope.query, scope.parentLocations, scope.allOptions);
      if (isCurrent()) {
        setSnapshot({ scope, items: result?.items ?? [], metadata: result?.metadata, isLoading: false });
      }
      return result?.items ?? null;
    } catch (cause) {
      if (isCurrent()) {
        const error = cause instanceof Error ? cause : new Error('Failed to load items', { cause });
        const message = reason === 'all' ? 'Error getting all items' : 'Error loading items:';
        logger.error(`${scope.name}: ${message}`, error);
        setSnapshot(previous => ({
          scope,
          items: previous?.scope === scope ? previous.items : [],
          metadata: previous?.scope === scope ? previous.metadata : void 0,
          isLoading: false,
          error
        }));
      }
      if (reason === 'all') throw cause;
      return null;
    }
  }, [scope]);

  const retry = useCallback(async () => { await read('refresh'); }, [read]);

  useEffect(() => {
    if (!scope.parentLocations) return;
    active.current = { scope, generation: 0 };
    logger.trace('useEffect[queryString] %s', queryString);
    void read('initial');
    const subscription = scope.cache?.subscribe(retry, {
      eventTypes: ['query_invalidated'],
      debounceMs: 0
    });
    return () => {
      active.current = null;
      subscription?.unsubscribe?.();
    };
  }, [scope, queryString, read, retry]);

  const all = useCallback(async () => {
    if (scope.parentLocations) {
      logger.debug(`${scope.name}: all`, {
        query: abbrevQuery(scope.query), parentLocations: abbrevLKA<L1, L2, L3, L4, L5>(scope.parentLocations)
      });
      return read('all');
    }
    logger.default(`${scope.name}: No parent locations present to query for all containeditems`,
      { query: abbrevQuery(scope.query) });
    throw new Error(`No parent locations present to query for all containeditems in ${scope.name}`);
  }, [scope, read]);

  const one = useCallback(async () => {
    if (parentLocations) {
      logger.trace('one', { query: abbrevQuery(query), parentLocations: abbrevLKA<L1, L2, L3, L4, L5>(parentLocations) });
      try {
        const result = await oneItem(query, parentLocations) as V | null;
        return result;
      } catch (error) {
        logger.error(`${name}: Error getting one item`, error);
        throw error;
      }
    } else {
      logger.default(`${name}: No parent locations present to query for one containeditem`,
        { query: abbrevQuery(query) });
      throw new Error(`No parent locations present to query for one containeditem in ${name}`);
    }
  }, [oneItem, parentLocations, query, name]);

  return CItemsProvider<V, S, L1, L2, L3, L4, L5, Parent>({
    name,
    adapter,
    children,
    context,
    contextName,
    renderEach,
    items: current?.items ?? [],
    isLoadingParam: current?.isLoading ?? Boolean(parentLocations),
    metadata: current?.metadata,
    error: current?.error,
    retry,
    parent,
    parentContextName,
    overrides: {
      all: all,
      one: one,
    },
  });
}
