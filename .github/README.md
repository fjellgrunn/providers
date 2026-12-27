# @fjell/providers

Provides React components and hooks for a single Item or a collection. Use a context scoped to the current client and selection. Clear it when the user or account changes.

[npm 5.1.1](https://www.npmjs.com/package/@fjell/providers/v/5.1.1) · [Release source](https://github.com/fjellgrunn/providers/tree/c4fe868860fc35a5ddfde55f903cc395c791250a) · [Manifest](https://github.com/fjellgrunn/providers/blob/c4fe868860fc35a5ddfde55f903cc395c791250a/package.json)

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

## Read Items from React context

Create separate provider state for each session and active parent. Keep a request associated with the selection that initiated it. Render loading, missing, failed and ready states independently.

| API | Use |
| --- | --- |
| `PItemsProvider`, `CItemsProvider` | Provide a collection of primary or contained Items to a React subtree. |
| `PItem`, `CItem` | Access individual Item state through the corresponding primary or contained context. |

A rendered view may contain fewer fields than the stored Item. Use a permitted change operation to edit it. Reject late responses after a selection change.

## Application checks

Change accounts during an outstanding read. Complete the earlier request last. The UI must keep the current account’s data and provide a retry for a failed current request.

## Documentation

[API reference](https://getfjell.com/providers.html?language=typescript) · [Diagram](https://getfjell.com/diagrams.html?language=typescript#flow-providers) · [Dependencies](https://getfjell.com/architecture.html?language=typescript#part-providers) · [Tests](https://getfjell.com/providers.html?language=typescript#reference-check)

[Integration and tests](https://github.com/fjellgrunn/providers/blob/working/docs/README.md) · [More examples](https://getfjell.com/example-node.html#sample-providers) · [Agent guide](https://getfjell.com/agents.html#guide-providers)
