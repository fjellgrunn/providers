# Source map · @fjell/providers 5.1.1

Resolve `@fjell/providers` in the consuming workspace. Check the exact export map, declarations and ESM entry point before generating an import.

## Start here

- [`AItem`](https://github.com/fjellgrunn/providers/blob/4364524e49dcb3ac184cce6eec482bdc995c62c1/src/index.ts#L2) · reference

Inspect the matching React context and hook before changing state ownership. Use a fresh provider value for each server render. Test AItem.useAItem with its intended provider, then check the real contained view under a changed parent.

Use these anchors to inspect the declarations and the relevant examples in a single revision. A file path is a reference for reading source. It does not grant a supported deep import. Confirm argument and return types before editing the caller.

## Read a check before implementing

- [`useCItemProvider`](https://github.com/fjellgrunn/providers/blob/4364524e49dcb3ac184cce6eec482bdc995c62c1/tests/contained/CItemContext.test.tsx#L15)
- [`should return the context value if used within its provider`](https://github.com/fjellgrunn/providers/blob/4364524e49dcb3ac184cce6eec482bdc995c62c1/tests/contained/CItemContext.test.tsx#L17)
- [`should throw error when used outside of provider`](https://github.com/fjellgrunn/providers/blob/4364524e49dcb3ac184cce6eec482bdc995c62c1/tests/contained/CItemContext.test.tsx#L44)

The [reference file](https://github.com/fjellgrunn/providers/blob/4364524e49dcb3ac184cce6eec482bdc995c62c1/tests/contained/CItemContext.test.tsx) comes from `4364524e49dcb3ac184cce6eec482bdc995c62c1`. Its SHA-256 is `442f54737980c6ff81e285ebed21f324cf3e3204dc02e3a37c3bc6006d3ffe17`. Compare the complete file at that commit with the recorded bytes if there is a version discrepancy.

## Catch the wrong result

Render twice with separate server request contexts. Neither an old value nor an old failure may appear in the next response.

[Run the source checks](verify.md) · [Plan an integration](use.md)
