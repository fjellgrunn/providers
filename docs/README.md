# @fjell/providers · Integration

Provides React components and hooks for a single Item or a collection. Use a context scoped to the current client and selection. Clear it when the user or account changes.

[npm 5.1.1](https://www.npmjs.com/package/@fjell/providers/v/5.1.1) · [Release source](https://github.com/fjellgrunn/providers/tree/c4fe868860fc35a5ddfde55f903cc395c791250a) · [Manifest](https://github.com/fjellgrunn/providers/blob/c4fe868860fc35a5ddfde55f903cc395c791250a/package.json)

[Run the example](https://github.com/fjellgrunn/providers/blob/working/.github/README.md) · [Source](providers.mjs)

## Read Items from React context

Create separate provider state for each session and active parent. Keep a request associated with the selection that initiated it. Render loading, missing, failed and ready states independently.

| API | Use |
| --- | --- |
| `PItemsProvider`, `CItemsProvider` | Provide a collection of primary or contained Items to a React subtree. |
| `PItem`, `CItem` | Access individual Item state through the corresponding primary or contained context. |

A rendered view may contain fewer fields than the stored Item. Use a permitted change operation to edit it. Reject late responses after a selection change.

## Direct dependencies

Declared Fjell dependencies in the [release manifest](https://github.com/fjellgrunn/providers/blob/c4fe868860fc35a5ddfde55f903cc395c791250a/package.json).

- [`@fjell/cache`](https://getfjell.com/cache.html?language=typescript) · `5.1.1`
- [`@fjell/client-api`](https://getfjell.com/client-api.html?language=typescript) · `5.1.1`
- [`@fjell/core`](https://getfjell.com/core.html?language=typescript) · `5.0.3`
- [`@fjell/logging`](https://getfjell.com/logging.html?language=typescript) · `5.0.2`
- [`@fjell/types`](https://getfjell.com/types.html?language=typescript) · `5.0.1`

## Verify the release

1. Use an empty directory and the [example program](https://github.com/fjellgrunn/providers/blob/working/docs/providers.mjs). Check the output against the expected output.
2. Inspect the dependency tree with `npm ls @fjell/providers` and confirm `5.1.1`. Match the installed version to the [release source](https://github.com/fjellgrunn/providers/tree/c4fe868860fc35a5ddfde55f903cc395c791250a) before comparing behavior.
3. Change accounts during an outstanding read. Complete the earlier request last. The UI must keep the current account’s data and provide a retry for a failed current request.

## Render a selected record and clear it

Read the current Item from a React context. A null selection clears the previous value. The example uses server rendering and makes no network requests.

Save [providers.mjs](https://github.com/fjellgrunn/providers/blob/working/docs/providers.mjs) in an empty directory. Run the following with Node.js 22.14+ or 24 and npm.

```sh
npm install --save-exact @fjell/providers@5.1.1 react@19.3.1 react-dom@19.3.1
node providers.mjs
```

```js
import { createContext, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AItem } from "@fjell/providers";

const Entry = createContext(undefined);
function Amount() {
  const { item } = AItem.useAItem(Entry, "Entry");
  return createElement("b", null, item?.cents ?? "Empty");
}
function render(item) {
  const props = { value: { item } };
  return renderToStaticMarkup(createElement(Entry.Provider, props, createElement(Amount)));
}
const at = new Date("2026-01-01T00:00:00Z");
const events = { created: { at }, updated: { at }, deleted: { at: null } };
const key = { kt: "entry", pk: 0, loc: [{ kt: "account", lk: "A" }] };
console.log(render({ key, events, cents: 1250 }));
console.log(render(null));
```

Expected output

```text
<b>1250</b>
<b>Empty</b>
```

## Related APIs

- [Scope and invalidate cached data](https://getfjell.com/cache.html?language=typescript)
- [Client requests and response identity](https://getfjell.com/client-api.html?language=typescript)
- [Primary keys and composite keys](https://getfjell.com/types.html?language=typescript)

[API reference](https://getfjell.com/providers.html?language=typescript) · [Diagram](https://getfjell.com/diagrams.html?language=typescript#flow-providers) · [Dependencies](https://getfjell.com/architecture.html?language=typescript#part-providers) · [Tests](https://getfjell.com/providers.html?language=typescript#reference-check)

<details>
<summary>Earlier API examples and project notes</summary>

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

</details>
