# Stage Plot Builder desktop

The web app in its own window for Mac and Windows. It uses the same files as the web version (packed in at build time),
works fully offline apart from the optional "Ask the free AI" button, and unlocks with a licence key for life.

## Licence keys

One line of text: `SPB1.<payload>.<signature>`

- payload: base64url JSON `{"id", "name", "email", "plan": "lifetime", "iat"}`
- signature: base64url, raw 64-byte Ed25519 signature of the text `SPB1.<payload>`

The app checks the key itself with the public keys in `licence/keys.json`; it never contacts a server, so a key
keeps working whatever happens to the website. The private key must only ever live with the shop's key issuer.
**Keep a backup of it**: without it no new keys can be made for the public key built into the app.
`live` in `keys.json` is empty until the issuer exists, and release builds refuse to run until it is filled in.
An offline key cannot stop someone sharing it, but it shows the buyer's name and email.

`test` keys only work in test builds. Make one with `npm run test:key -- "Name" name@example.com`.

## Run and build

```
npm install
npm start               # run from source, accepts test keys
npm test                # licence checks
npm run build:test      # installers that accept test keys
npm run build:release   # installers for customers
```

The "Desktop app" GitHub workflow runs only when asked: add the label `build desktop` to a pull request (remove and
re-add it to build again), or start it by hand once it is on `main`. It builds both installers and runs `test/smoke.js` on the built Mac and Windows apps.

## Signing

- **Mac**: customers need a signed and notarised app. Add these repository secrets from the Apple Developer account:
  `MAC_CERT_P12` (Developer ID Application certificate, base64), `MAC_CERT_PASSWORD`, `APPLE_ID`,
  `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`.
- **Windows**: the installer is unsigned, so Windows shows an "unknown publisher" warning.
