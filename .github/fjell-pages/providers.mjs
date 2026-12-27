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
