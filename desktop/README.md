# Stage Plot Builder desktop

The web app in its own window for Mac and Windows. It uses the same files as the web version (packed in at build time),
works fully offline apart from the optional "Ask the free AI" button, and is free: no key, login or limits.

## Run and build

```
npm install
npm start       # run from source
npm run build   # installer for this computer
```

The "Desktop app" GitHub workflow runs only when asked: add the label `build desktop` to a pull request (remove and
re-add it to build again), or start it by hand once it is on `main`. It builds both installers and runs `test/smoke.js` on the built Mac and Windows apps.

## Signing

- **Mac**: people need a signed and notarised app. Add these repository secrets from the Apple Developer account:
  `MAC_CERT_P12` (Developer ID Application certificate, base64), `MAC_CERT_PASSWORD`, `APPLE_ID`,
  `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`.
- **Windows**: the installer is unsigned, so Windows shows an "unknown publisher" warning.
