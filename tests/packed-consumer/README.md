# Packed Providers smoke tests

`smoke.mjs` is the existing v4 publishing-line SSR check. It explicitly exits
because the published v4 Cache has module-level timers that hold Node open.

For v5, install the Providers tarball and a coherent v5 dependency graph into a
fresh consumer. Install the candidate Cache tarball as a direct consumer
dependency if the v5 candidate is not yet on npm, and verify Providers resolves
that same Cache (no nested copy). Also install React, React DOM, and `@fjell/registry`
for the fixture. Copy `smoke-v5.mjs` and `shutdown-v5.test.mjs` to the consumer root,
then run `node --test shutdown-v5.test.mjs` there.

The v5 check uses a real in-memory Cache with an in-process API stub. It verifies
one API read across two lookups and renders the record through the packed
Providers adapter. The child must destroy the cache instance, reach Node's
`beforeExit` event, and exit normally within the watchdog. Do not run the v4
fixture as a substitute for this v5 check.
