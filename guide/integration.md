# Connecting @fjell/providers

Use the verified tag for reproduction. Recheck the version in `package.json` before applying this to a newer checkout.

## Where it fits

Bind Fjell client and cache operations to a React subtree so components can share scoped state. Use this only in a React client. Tear down the old context on sign-out and recheck authorization on the server.

The [example](usage.md) makes one point observable. The Fjell Item hook reads a small React context. Server rendering escapes the player name, renders an empty selection and rejects a missing provider. This checks server-rendered output. Browser events, cache subscriptions and permission changes require a mounted test.

## Two connections to consider

| Neighbor | How the application uses it |
| --- | --- |
| [@fjell/cache](https://getfjell.com/cache.html?language=typescript) | Derive a fresh cache scope on a club switch and unsubscribe the old view. |
| [@fjell/client-api](https://getfjell.com/client-api.html?language=typescript) | Check that a late response is still intended for the mounted selection before rendering it. |

These are design choices. The actual direct Fjell relationships in the [release manifest](https://github.com/fjellgrunn/providers/blob/4364524e49dcb3ac184cce6eec482bdc995c62c1/package.json) are listed below.

[@fjell/cache](https://getfjell.com/cache.html?language=typescript), [@fjell/client-api](https://getfjell.com/client-api.html?language=typescript), [@fjell/core](https://getfjell.com/core.html?language=typescript), [@fjell/logging](https://getfjell.com/logging.html?language=typescript), [@fjell/types](https://getfjell.com/types.html?language=typescript).

## Try the boundary in your application

Delay a response, switch clubs and assert that the earlier selection cannot repopulate the new screen.

Check an outcome and its side effects separately. Keep the authorization decision with the application. [Read the related chapters](https://getfjell.com/books.html#route-frontend) or [run the focused checks](playbooks.md).
