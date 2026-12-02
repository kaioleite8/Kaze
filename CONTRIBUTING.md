# Contributing to Kaze

Start with `npm test`, `npm run build:public` and `npm run preview`.
The preview runs on 127.0.0.1:8080 and does not simulate native TV services.
There are no npm dependencies for building the web application.

Use plain ES5-compatible JavaScript and keep modules independent. Preserve the
Settle app ID and existing local-storage keys until an explicit migration exists.
Keep both docks unchanged when working on content rows. Scroll panels internally;
never call scrollIntoView on content inside the clipped TV stage.

Vetro commands belong in src/js/vetro.js. The Nuvio catalog bridge is read-only;
addon URLs stay in its private root-owned cache. Layout backups include opaque
catalog IDs, never source URLs or credentials. Fetch selected rows only, limit
metadata requests to three concurrently, and reuse six-hour row caches.

Run tests relevant to the change, then test focus and return behavior on a TV.
Never commit private/, config.local.js, signed packages, account caches or keys.
Preserve the original license and author notices. See README.txt for deployment.
