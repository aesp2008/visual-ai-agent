# Extension

Chrome Manifest V3 extension, built with Vite + `@crxjs/vite-plugin` + TypeScript.

## Develop

```bash
npm install
npm run dev      # watches and rebuilds into dist/
```

Load `dist/` as an unpacked extension via `chrome://extensions` (Developer mode → Load unpacked).

## Structure

```
src/
  background/   Service worker: activity tracking, session state, backend sync
  content/      Injected content script: DOM interaction tracking
  popup/        Toolbar popup UI: status, enable/disable, backend URL
  shared/       Types and config shared across all three contexts
```
