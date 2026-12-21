# PWA update protocol

- `sw.js` owns the installed application version (`APP_VERSION`).
- During installation, the Service Worker persists that version as a numeric string in its own Cache Storage namespace.
- At online startup, `index.html` asks the active Service Worker for its locally installed version and fetches `version.json` from the network with caching disabled.
- An update is offered only when the server version is greater than the installed Service Worker version.
- The waiting Service Worker is activated only after the user presses the update button. The page reloads after `controllerchange`.
- Offline startup continues using the cached application and does not display a false update prompt.
