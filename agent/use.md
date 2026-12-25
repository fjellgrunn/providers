# React providers in TypeScript · @fjell/providers 5.1.1

A React subtree needs an owner for in-flight and cached state. A view can become stale while a request is still running.

## Check the fit

A synchronous component receiving its data as props has no need for another provider.

Context and escaping protect different things. The service still authorizes reads and strips private fields before transmission.

## Locate the implementation

Look in the exact installed package directory selected by the consumer's lockfile. Multiple copies can coexist. The expected entry in the distributed project is `AGENTS.md`. If an older artifact has no guide, compare the version and revision with the [reference checkout](https://github.com/fjellgrunn/providers/tree/4364524e49dcb3ac184cce6eec482bdc995c62c1). Use the matching guide as an external reference.

Check the installed version and integrity in the application's lockfile. A repository branch can predate the installed package.

## Start with the public surface

`AItem`

Inspect the matching React context and hook before changing state ownership. Use a fresh provider value for each server render. Test AItem.useAItem with its intended provider, then check the real contained view under a changed parent.

Find the relevant definitions in [the source map](api.md). Inspect [the source example or test](https://github.com/fjellgrunn/providers/blob/4364524e49dcb3ac184cce6eec482bdc995c62c1/tests/contained/CItemContext.test.tsx) for concrete argument shapes. Confirm imports with the package's own exports. Avoid paths inside an implementation just because an example can reach them from its source checkout.

## Ask for a bounded change

Mount a fixture for A, request its entry and switch to B before A resolves. Make the loader complete in reverse order.

Keep application policy separate from what a library demonstrates. B's state is visible after the switch and A's late response never replaces it. Confirm the counterexample in [the verification guide](verify.md) before enabling the change.

## Give the agent a starting point

In a project-aware coding tool such as Claude Code, point to the exact installed directory. In ChatGPT, share the contract file, public declarations or cited test, and a small synthetic input. Omit customer data and credentials. Without a runner, ask for a test and label its result as predicted.

> Read the installed @fjell/providers manifest and FJELL_AGENT.json or the attached copies. State the revision and one reason to skip this dependency. Mount a fixture for A, request its entry and switch to B before A resolves. Make the loader complete in reverse order. First propose a failing check. Render twice with separate server request contexts. Neither an old value nor an old failure may appear in the next response. Use only synthetic data. Ask before any external write or new service. Separate predictions from tests you actually ran. Return the render sequence, disposal observation and a deterministic test using controlled promises.

[Read the machine contract](../FJELL_AGENT.json) · [Open the workflow](SKILL.md)
