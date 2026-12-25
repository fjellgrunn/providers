# Verify @fjell/providers 5.1.1

## Reproduce from source

[Baseline 5.1.0 at 4364524e49dc](https://github.com/fjellgrunn/providers/tree/4364524e49dcb3ac184cce6eec482bdc995c62c1) · [Evidence file](https://github.com/fjellgrunn/providers/blob/4364524e49dcb3ac184cce6eec482bdc995c62c1/tests/contained/CItemContext.test.tsx)

Run source checks only from a clean, trusted checkout. An installed package may omit the test suite. The linked baseline predates this documentation package. Repeat the check on the installed version before claiming it passed there. Read the test file, fixtures, hooks and service requirements before running any commands. Installation may download dependencies and execute project build steps.

Use Node.js 24 and the source lockfile. Run npm test separately for broader coverage. Some full test scripts also run formatting or generate output.

```sh
npm ci
npx --no-install vitest run tests/contained/CItemContext.test.tsx
```

## Test the consumer separately

The following is a proposed application exercise. The linked source check covers one part of the problem. It cannot certify the consuming application.

1. Mount a fixture for A, request its entry and switch to B before A resolves. Make the loader complete in reverse order.
2. **Observe success.** B's state is visible after the switch and A's late response never replaces it.
3. **Break one assumption.** Render twice with separate server request contexts. Neither an old value nor an old failure may appear in the next response.
4. **Check the boundary.** Context and escaping protect different things. The service still authorizes reads and strips private fields before transmission.

Start with an assertion that fails for the intended reason. A missing tool, permission failure or skipped case cannot serve as that failure. Restore the correct implementation, repeat both checks and keep the failing fixture in the suite.

## Handoff

Return the render sequence, disposal observation and a deterministic test using controlled promises.

Record the revision, runtime, command, exit status and skipped services. Separate the observed baseline, the observed application result and what remains unverified. Stop when the version or surface differs from the one reviewed. Request an updated source reference before proceeding.

[Integration](use.md) · [Machine contract](../FJELL_AGENT.json)
