<p align="center">
  <img src="docs/logo.png" alt="Just Marketplace logo" width="96" height="96">
</p>

<h1 align="center">Just Marketplace</h1>

<p align="center">
  Use Facebook Marketplace without the rest of Facebook.<br>
  A free, open-source extension for <b>Chrome</b> and <b>Brave</b>.
</p>

<p align="center">
  <a href="https://github.com/white-puma/justmarketplace/releases/latest"><b>Download the latest release</b></a>
</p>

---

Just Marketplace turns Facebook into a buying-and-selling tool. The news feed, Reels, Watch, Groups, Gaming, notifications and everything else are blocked. If you open any of them, you land on Marketplace instead.

<p align="center">
  <img src="docs/popup-light.png" alt="The Just Marketplace popup, with Block Facebook and Allow Messenger switched on" width="320">
  &nbsp;
  <img src="docs/popup-dark.png" alt="The same popup in dark mode" width="320">
</p>

## Features

- **Marketplace only.** Every other Facebook page redirects to Marketplace, whether you type the address, follow a link or click around inside Facebook.
- **Fewer distractions.** Links to blocked areas, the "Search Facebook" box and the notifications bell are hidden from the top bar and menus.
- **Messenger when you need it.** Keep Messenger on to chat with buyers and sellers, or turn it off and use the Marketplace inbox.
- **Pause anytime.** Flip **Block Facebook** off to use Facebook normally, without uninstalling.
- **Nothing breaks sign-in.** Logging in, security checks, account settings and "Log in with Facebook" on other sites keep working.
- **Private.** No tracking, no analytics, no servers. See [Privacy](#privacy).

## Install

Just Marketplace isn't in the Chrome Web Store yet, so you install it in a few clicks from GitHub.

1. Go to the [latest release](https://github.com/white-puma/justmarketplace/releases/latest) and download **just-marketplace-v….zip** under **Assets**.
2. Unzip it. You get a folder called `just-marketplace`. Move it somewhere it can stay, such as your Documents folder, because the browser loads the extension from there.
3. Open your browser's extensions page:
   - **Chrome:** type `chrome://extensions` in the address bar
   - **Brave:** type `brave://extensions` in the address bar
4. Turn on **Developer mode** (top-right corner).
5. Click **Load unpacked** and select the `just-marketplace` folder.
6. Optional: click the puzzle-piece icon in the toolbar and pin **Just Marketplace** so its switches are one click away.

Reload any Facebook tabs you already had open.

> **Why "Developer mode"?** Chrome and Brave only install extensions automatically from the Chrome Web Store. Load unpacked is the standard way to install an extension from anywhere else. The code is all in this repository for you to read.

### Updating

1. Download the newest zip from [Releases](https://github.com/white-puma/justmarketplace/releases).
2. Replace the contents of your `just-marketplace` folder with the new files.
3. On the extensions page, click the **reload** icon on the Just Marketplace card.

Your settings are kept.

### Uninstalling

Click **Remove** on the Just Marketplace card on the extensions page, then delete the folder.

## Settings

Click the Just Marketplace icon in the toolbar.

| Setting | Default | What it does |
| --- | --- | --- |
| **Block Facebook** | On | Turns all blocking on or off. The badge shows **Active** or **Paused**. |
| **Allow Messenger** | On | Lets you open Messenger (facebook.com/messages and messenger.com) to chat with buyers and sellers. When off, Messenger links go to the Marketplace inbox. |

**Open Marketplace** opens Marketplace in a new tab. Settings sync across computers signed in to the same browser profile.

## Privacy

Just Marketplace doesn't collect, store or send any data. It has no analytics and talks to no server. Its only saved data is your two settings, kept in your browser's own extension storage.

It asks for these permissions:

| Permission | Why |
| --- | --- |
| Access to facebook.com and messenger.com | To redirect blocked pages and hide links to them. It doesn't run on any other site. |
| `declarativeNetRequest` | To redirect blocked pages before they load. |
| `storage` | To remember your two settings. |

## Known limits

- With **Allow Messenger** on, your personal chats are reachable too. Facebook doesn't reliably mark which conversations are Marketplace ones, so the extension can't show only those. If you only need Marketplace chats, turn Messenger off and use the Marketplace inbox.
- Hiding the notifications bell and Messenger button relies on Facebook's English labels. Blocking works in every language.
- Facebook changes its layout often. If something you expect to be hidden shows up, please [open an issue](https://github.com/white-puma/justmarketplace/issues).

## For developers

### Project layout

| Path | What it is |
| --- | --- |
| `manifest.json` | Extension manifest (Manifest V3) and version number. |
| `src/rules.js` | The single list of allowed Facebook paths, shared by everything else. |
| `src/background.js` | Service worker. Installs [declarativeNetRequest](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest) rules so full page loads of blocked pages redirect before they render. |
| `src/content.js`, `src/content.css` | Handle navigation inside Facebook's single-page app: block clicks on blocked links, watch the URL, hide navigation to blocked areas. |
| `popup/` | The toolbar popup. |
| `scripts/build.sh` | Builds the release zip into `dist/`. |

To allow another Facebook path, add it to `ALWAYS_ALLOWED_PATHS` in `src/rules.js` and reload the extension.

### Running from source

Clone the repository and use **Load unpacked** on the repository folder itself. After editing, click **reload** on the extension's card.

### Releasing a new version

1. Update `version` in `manifest.json` (for example `1.1.0`) and add an entry to `CHANGELOG.md`.
2. Merge to `main`.
3. Publish the release, either way:
   - On GitHub, go to **Releases → Draft a new release**, type the tag `v1.1.0` (choose "Create new tag on publish"), and click **Publish release**.
   - Or push a tag:
     ```sh
     git tag v1.1.0
     git push origin v1.1.0
     ```

The [Release workflow](.github/workflows/release.yml) checks that the tag matches `manifest.json`, builds `just-marketplace-v1.1.0.zip`, and attaches it to the release with install notes. It takes about a minute.

### Chrome Web Store

The same zip can be uploaded to the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole). Publishing there needs your own developer account (one-time registration fee) and a store listing with screenshots and a privacy disclosure; the [Privacy](#privacy) section above covers what's needed. Brave installs extensions from the Chrome Web Store too.

## License

[MIT](LICENSE)
