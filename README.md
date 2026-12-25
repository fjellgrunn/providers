[![Fjell React Providers · TypeScript. Items and view state in React.](https://raw.githubusercontent.com/fjellgrunn/.github/852d51c72c2be6148576036a765d66b113c54f45/art/providers.jpg)](https://getfjell.com/providers.html?language=typescript)

[Field guide](https://getfjell.com/providers.html?language=typescript) · [Diagram](https://getfjell.com/diagrams.html?language=typescript#flow-providers) · [Connections](https://getfjell.com/architecture.html?language=typescript#part-providers) · [For agents](https://getfjell.com/agents.html)

# @fjell/providers

> Use React to display shared state. Switch accounts while a read is pending and verify that the previous account’s result stays out of the new view.

## What does a roster card show after the selection clears?

**[@fjell/providers@5.1.0](https://github.com/fjellgrunn/providers/tree/4364524e49dcb3ac184cce6eec482bdc995c62c1) · Node.js 22 + 24**

The React view escaped the name and cleared it for the next request.

[Run the example](guide/usage.md) · [View source](https://github.com/fjellgrunn/example-node/blob/a67a9797ed28874a4d0cb6c7c2512ea2673ae076/examples/providers.tsx) · [Agent playbook](guide/playbooks.md) · [When to use it](guide/index.md)

This checks server-rendered output. Browser events, cache subscriptions and permission changes require a mounted test.

> The project notes below span earlier releases. Use the pinned example for a clean install.

React providers for Fjell operations.

## v3.0.0 Breaking Changes

Providers now align with `@fjell/core` Operations interfaces:
- **AItems** → Collection operations (maps to `CollectionOperations`)
- **AItem** → Instance operations (maps to `InstanceOperations`)
- **AItemAdapter** → Full operations interface

### The Provider Pattern

```typescript
// Collection Provider (working with arrays)
<ItemsProvider>
  {({ items, create, all }) => (
    // items: V[]
    // create, all, etc. - collection operations
  )}
</ItemsProvider>

// Instance Provider (working with single item)
<ItemProvider itemKey={key}>
  {({ item, update, remove }) => (
    // item: V | null
    // update, remove, etc. - instance operations
  )}
</ItemProvider>
```

This pattern directly reflects core's specialized Operations interfaces.

### Migration from v2.x

No code changes required. The provider APIs remain backward compatible.

## Overview

Fjell Providers offers a comprehensive set of React providers and hooks that make it easy to integrate Fjell's powerful data management capabilities into your React applications. Built on top of [@fjell/core](https://www.npmjs.com/package/@fjell/core), [@fjell/cache](https://www.npmjs.com/package/@fjell/cache), and [@fjell/client-api](https://www.npmjs.com/package/@fjell/client-api), this package provides type-safe, performant React components and hooks.

## Key Features

- **React Context Integration**: Seamless integration with React's context system
- **Type Safety**: Full TypeScript support with comprehensive type definitions
- **Performance Optimized**: Built with React 19 and modern React patterns
- **Error Boundaries**: Robust error handling with React Error Boundary
- **Caching Support**: Integrated caching capabilities through Fjell Cache
- **API Integration**: Easy connection to Fjell Client API

## Installation

```bash
npm install @fjell/providers
# or
npm install @fjell/providers
# or
yarn add @fjell/providers
```

## Dependencies

This package depends on several Fjell ecosystem packages:

- `@fjell/cache` - Caching functionality
- `@fjell/client-api` - API client capabilities
- `@fjell/core` - Core Fjell functionality
- `@fjell/logging` - Logging capabilities
- `react` & `react-dom` - React framework
- `react-error-boundary` - Error handling

## Quick Start

```tsx
import { AItemProvider, useAItem } from '@fjell/providers';

function App() {
  return (
    <AItemProvider>
      <MyComponent />
    </AItemProvider>
  );
}

function MyComponent() {
  const { items, loading, error } = useAItem();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      {items.map(item => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>
  );
}
```

## Components

### Primary Providers
- **AItemProvider** - Main item provider with comprehensive functionality
- **AItemsProvider** - Multiple items management

### Contained Providers
- **CItemProvider** - Contained item provider for specific contexts
- **CItemsProvider** - Multiple contained items management

### Adapters
- **AItemAdapter** - Adapter component for item transformation and mapping

## Faceted Data Access

Fjell Providers includes a powerful faceting system that allows you to retrieve pre-computed results for specific queries or computations within your React contexts.

### Faceted Hook

The `useFacetResult` hook provides access to cached facet results:

```tsx
import { useFacetResult } from '@fjell/providers';

function MyComponent() {
  // Retrieve a facet result with parameters
  const searchResults = useFacetResult(
    MyItemContext,
    "MyItemContext",
    "search",
    { query: "typescript", limit: 10 }
  );

  const aggregatedData = useFacetResult(
    MyItemContext,
    "MyItemContext",
    "aggregate",
    { groupBy: "category", metric: "count" }
  );

  return (
    <div>
      {searchResults && (
        <div>
          Found {searchResults.length} results
        </div>
      )}
    </div>
  );
}
```

### Key Features

- **Parameter Stability**: Uses stable hashing to ensure consistent parameter keys
- **Type Safety**: Strongly typed context integration
- **Caching**: Accesses pre-computed results stored in provider context
- **Error Handling**: Validates hook usage within correct provider context

### Facet Results Structure

Facet results are organized hierarchically within the provider context:

```tsx
interface ContextType {
  facetResults: Record<string, Record<string, any>>;
  // facetResults[facetName][parameterHash] = result
}
```

This structure allows for efficient lookup of results based on facet names and parameterized queries, enabling complex data access patterns while maintaining performance through pre-computation and caching.

## Error Handling

All providers include robust error handling through React Error Boundary integration:

```tsx
import { AItemProvider } from '@fjell/providers';

function App() {
  return (
    <AItemProvider
      onError={(error, errorInfo) => {
        console.error('Provider error:', error, errorInfo);
      }}
    >
      <YourApp />
    </AItemProvider>
  );
}
```

## TypeScript Support

Fjell Providers is built with TypeScript and provides comprehensive type definitions:

```tsx
import type { AItem, AItemConfig } from '@fjell/providers';

interface CustomItem extends AItem {
  customField: string;
}

const config: AItemConfig<CustomItem> = {
  // Fully typed configuration
};
```

## Performance

- Built with React 19 for optimal performance
- Integrated caching through @fjell/cache
- Optimized re-rendering patterns
- Memory-efficient data management

## License

Apache-2.0

## Contributing

This package is part of the Fjell ecosystem. For contributing guidelines and development setup, please refer to the main Fjell documentation.

Built by the Fjell team.

### Loading a contained collection

`CItemsQuery` keeps its rows, pagination and error together. Changing the parent
path, query, page options or source hides the previous rows immediately. Only
the most recent request for the current inputs can update the collection.
A failed refresh retains the last successful page for those same inputs.

```tsx
const { items, isLoading, error, retry } = CItems.useCItems(players, 'players');
if (isLoading) return <p>Loading players…</p>;
if (error) return <button onClick={retry}>Retry loading players</button>;
return <p>{items.length} players</p>;
```

A retry reports failure through `error`. Calling `all()` explicitly still
rejects on failure. Other collection providers may omit `error` and `retry`.
For typed primary and nested contexts see `tests/packed-consumer/nested-query.tsx`.

### Explicit keys on create

Both primary and contained adapters pass `create(item, { key })` through to
the cache. An explicit zero is a valid ID. The key for a contained item must
include its full parent path. Pass `{ locations }` instead when the server
assigns a contained ID. The server must authorize client-selected IDs.

### Selecting one record

`PItemLoad` and `CItemLoad` clear the previous item and its locations on a
change of key or owner. A read that finishes after another selection cannot
replace the current item or raise an obsolete error. An active read failure
still reaches the error boundary. A primary selection uses one read for
loading and rendering. A cache change can trigger a fresh read.

When the parent is absent or its key or locations disagree with the requested
path, `CItemLoad` exposes no selection and makes no read. Clearing the parent
also hides a previously supplied child, even if the caller retains that child
or its key until the next render.
