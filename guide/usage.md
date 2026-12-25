# What does a roster card show after the selection clears?

[@fjell/providers@5.1.0](https://www.npmjs.com/package/@fjell/providers/v/5.1.0) · [source v5.1.0](https://github.com/fjellgrunn/providers/tree/4364524e49dcb3ac184cce6eec482bdc995c62c1) · [field guide](https://getfjell.com/providers.html?language=typescript)

The Fjell Item hook reads a small React context. Server rendering escapes the player name, renders an empty selection and rejects a missing provider.

## Run with a checked lockfile

Use Node.js 22.14+ or 24. In a fresh parent directory run the following. The lab's checkout contains all sixteen exercises. The standalone variant below installs just this example’s inputs.

~~~sh
git clone --depth 1 --branch v0.1.0 https://github.com/fjellgrunn/example-node.git fjell-node-lab
cd fjell-node-lab
node scripts/run.mjs --describe providers
npm ci
npm test
node scripts/run.mjs --json providers
~~~

Look for this observation in the JSON result.

> The React view escaped the name and cleared it for the next request.

This checks server-rendered output. Browser events, cache subscriptions and permission changes require a mounted test.

## Run only this program

Start in a new empty directory outside the lab. Save the following as `package.json`. Keep the resulting lockfile for a repeatable run. It pins transitive versions that can change on a new resolution.

~~~json
{
  "name": "club-providers",
  "private": true,
  "type": "module",
  "version": "0.0.0",
  "dependencies": {
    "@fjell/providers": "5.1.0",
    "@fjell/types": "5.0.0",
    "react": "19.3.1",
    "react-dom": "19.3.1"
  },
  "devDependencies": {
    "typescript": "5.9.3",
    "@types/node": "22.20.8",
    "@types/react": "19.3.4",
    "@types/react-dom": "19.3.0"
  }
}
~~~

Save [providers.tsx](https://github.com/fjellgrunn/example-node/blob/a67a9797ed28874a4d0cb6c7c2512ea2673ae076/examples/providers.tsx) alongside the manifest. This listing matches its source at `a67a9797ed28`.

~~~tsx
import assert from "node:assert/strict";
import { createContext } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AItem } from "@fjell/providers";
import type { Item } from "@fjell/types";

type Player = Item<"player"> & { name: string };
type View = { item: Player | null };
const Roster = createContext<View | undefined>(undefined);
function Card() {
  const view = AItem.useAItem(Roster, "Roster");
  return <strong>{view.item?.name ?? "No selection"}</strong>;
}
const at = new Date("2026-04-19T15:00:00Z");
const player: Player = {
  key: { kt: "player", pk: 0 },
  name: "Mira & Lee",
  events: { created: { at }, updated: { at }, deleted: { at: null } },
};
function render(item: Player | null) {
  return renderToStaticMarkup(
    <Roster.Provider value={{ item }}>
      <Card />
    </Roster.Provider>,
  );
}
assert.equal(render(player), "<strong>Mira &amp; Lee</strong>");
assert.equal(render(null), "<strong>No selection</strong>");
assert.throws(() => renderToStaticMarkup(<Card />), /Roster/);
console.log("The React view escaped the name and cleared it for the next request.");
~~~

The two compiler invocations check Bundler resolution and produce a NodeNext build. Check the audit output, including any advisories below the failure threshold.

~~~sh
npm install --package-lock-only
npm ci
npm ls --all
npm audit --audit-level=high
node node_modules/typescript/bin/tsc providers.tsx --strict --noUncheckedIndexedAccess --verbatimModuleSyntax --noEmitOnError --target ES2022 --types node --outDir build --jsx react-jsx --noEmit --module ESNext --moduleResolution Bundler
node node_modules/typescript/bin/tsc providers.tsx --strict --noUncheckedIndexedAccess --verbatimModuleSyntax --noEmitOnError --target ES2022 --types node --outDir build --jsx react-jsx --module NodeNext
node build/providers.js
~~~

Both variants used synthetic data. The stand-alone program prints the observation above. [Try a related failure case](playbooks.md) or [review the integration](integration.md).
