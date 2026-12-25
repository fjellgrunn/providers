# @fjell/providers playbook

[@fjell/providers@5.1.0](https://www.npmjs.com/package/@fjell/providers/v/5.1.0) · [source v5.1.0](https://github.com/fjellgrunn/providers/tree/4364524e49dcb3ac184cce6eec482bdc995c62c1) · [field guide](https://getfjell.com/providers.html?language=typescript)

Use the verified tag for reproduction. Recheck the version in `package.json` before applying this to a newer checkout.

## 1. Decide before adding a dependency

Bind Fjell client and cache operations to a React subtree so components can share scoped state. Use ordinary React state if one component owns a local field and there is no shared Item or cache lifecycle.

Read the [decision record](https://getfjell.com/agents/providers.json) or run `node src/cli.mjs explain providers typescript` in [Navigator v0.2.0](https://github.com/fjellgrunn/navigator/tree/v0.2.0). The decision includes a proposed test. An adviser cannot certify the environment where your application will run.

## 2. Reproduce one behavior

Follow [the consumer run](usage.md). Match the package version, source SHA-256 and observation from `node scripts/run.mjs --json providers` with the [pinned recipe](https://github.com/fjellgrunn/example-node/blob/a67a9797ed28874a4d0cb6c7c2512ea2673ae076/recipes.json). If the dependency tree differs, record it before changing any code.

This checks server-rendered output. Browser events, cache subscriptions and permission changes require a mounted test.

## 3. Check the source

Use Node.js 22.14+ or 24 in a fresh folder. The checked source revision is `4364524e49dcb3ac184cce6eec482bdc995c62c1`.

~~~sh
git clone --depth 1 --branch v5.1.0 https://github.com/fjellgrunn/providers.git inspect-providers
cd inspect-providers
test "$(git rev-parse HEAD)" = "4364524e49dcb3ac184cce6eec482bdc995c62c1" || exit 1
npm ci
node node_modules/vitest/vitest.mjs run tests/cache-events-integration.test.tsx tests/contained/CItemContext.test.tsx
~~~

This focused run passed **7 tests** on each of Node.js 22.24 and 24.24. The consumer above runs against npm. The tests here exercise a source checkout.

- [tests/cache-events-integration.test.tsx](https://github.com/fjellgrunn/providers/blob/4364524e49dcb3ac184cce6eec482bdc995c62c1/tests/cache-events-integration.test.tsx)
- [tests/contained/CItemContext.test.tsx](https://github.com/fjellgrunn/providers/blob/4364524e49dcb3ac184cce6eec482bdc995c62c1/tests/contained/CItemContext.test.tsx)

## 4. Extend the exercise

Render the real provider, start a load and switch teams before it resolves. Deliver the old response last. Verify that it cannot replace the current selection and that unmount removes listeners.

This is a proposed application check. Record the setup, inputs, observations and any remaining differences. State whether the backing service was real, emulated or absent.
