# Using @fjell/providers 5.1.1 with an agent

A React subtree needs an owner for in-flight and cached state. A view can become stale while a request is still running.

**Read first.** Open [FJELL_AGENT.json](FJELL_AGENT.json) beside this file. Check `distribution` against the application before selecting `AItem`. Check the installed version and integrity in the application's lockfile. A repository branch can predate the installed package.

Inspect the matching React context and hook before changing state ownership. Use a fresh provider value for each server render. Test AItem.useAItem with its intended provider, then check the real contained view under a changed parent.

**Skip it when appropriate.** A synchronous component receiving its data as props has no need for another provider.

**First test.** Render twice with separate server request contexts. Neither an old value nor an old failure may appear in the next response.

Choose the [API references](agent/api.md), [integration guide](agent/use.md), [verification steps](agent/verify.md) or [task instructions](agent/SKILL.md). Use the source instructions only in a matching checkout. This guidance grants no access or permission to change a service.

---

## Working in the source repository

The following project notes apply to the source checkout. Some commands and links refer to tests or tools omitted from installed packages. Check the cited revision before comparing results.

# Working on @fjell/providers

[@fjell/providers@5.1.0](https://www.npmjs.com/package/@fjell/providers/v/5.1.0) · [source v5.1.0](https://github.com/fjellgrunn/providers/tree/4364524e49dcb3ac184cce6eec482bdc995c62c1) · [field guide](https://getfjell.com/providers.html?language=typescript)

Bind Fjell client and cache operations to a React subtree so components can share scoped state.

**When to skip it.** Use ordinary React state if one component owns a local field and there is no shared Item or cache lifecycle.

## Before editing

Use the verified tag for reproduction. Recheck the version in `package.json` before applying this to a newer checkout.

1. Read the [local decision](guide/index.md) and [integration boundaries](guide/integration.md). Confirm the application's actual version and dependencies.
2. Start with the [consumer example](guide/usage.md). What does a roster card show after the selection clears? Compare the program's last line with the expected observation.
3. Reproduce against the [focused source tests](guide/playbooks.md) and report the exact revision and Node version. Exercise any new behavior in the application as well as in the library.

Use this only in a React client. Tear down the old context on sign-out and recheck authorization on the server.

Check the React and React DOM peer ranges together (^19.1.2 in 5.1.0). Keep both aligned in the consuming app. Verify only one React instance serves the tree.

## Evidence for the change

Delay a response, switch clubs and assert that the earlier selection cannot repopulate the new screen.

If you are working in the full Fjell workspace, follow the parent `AGENTS.md` for linking, review and release procedures. Include the failing assertion, the smallest change, the passing check and what remains unverified. Keep synthetic fixtures separate from customer data. If you only read the [machine-readable decision](https://getfjell.com/agents/providers.json), label the result as a proposal.
