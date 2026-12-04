# Sticky Board (desktop app + download page)

A to-do board of sticky notes you can drag, draw on and pin to your desktop, packaged as a desktop app for Mac and Windows, plus the landing page people download it from.

- **Download page:** https://www.danieldane.com/stickynote2/
- **Releases (installers):** https://github.com/danieldanebuilds/stickynote2/releases/latest
- **Web version:** https://www.danieldane.com/stickynote2/app/

## What's here

| Path | What it is |
| --- | --- |
| `app/index.html` | The Sticky Board app itself (one self-contained page) |
| `main.js`, `preload.js` | Electron shell: window, floating widget (always on top), menu bar / tray item, Dock badge |
| `build/` | App icon and the menu bar icon |
| `site/` | The download page (`site/index.html`) and the browser version (`site/app/`) |
| `.github/workflows/release.yml` | Builds the installers on GitHub's Mac and Windows machines and attaches them to the release |

## Installers

Every tag `v*` builds and uploads:

| File | For |
| --- | --- |
| `StickyBoard-mac-arm64.dmg` | Macs with Apple Silicon (M1, M2, M3, M4) |
| `StickyBoard-mac-x64.dmg` | Macs with Intel |
| `StickyBoard-win-x64.exe` | Windows 10 and 11 |
| `StickyBoard-win-arm64.exe` | Windows on ARM |

The download page links to `releases/latest/download/<file>`, so a new release updates the links by itself.

The builds are **not code-signed**. macOS asks you to right-click the app and choose Open the first time, and Windows SmartScreen asks you to click More info, then Run anyway. Signing needs an Apple Developer ID ($99/year) and a Windows code-signing certificate.

## Make a new release

```bash
npm version patch          # bumps package.json and creates a tag
git push --follow-tags     # CI builds and publishes the installers
```

Then copy `site/` to the website repo (`danieldane-website/stickynote2/`) if the page changed.

## Run locally

```bash
npm install
npm start
```
