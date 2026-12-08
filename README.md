# Just Marketplace

A browser extension for **Chrome** and **Brave** that blocks everything on Facebook except **Facebook Marketplace**. No feed, no Reels, no Groups, no Watch, no notifications: just buying and selling.

## Features

- **Facebook is Marketplace-only.** Opening facebook.com, the news feed, groups, videos, profiles or anything else sends you to Marketplace instead.
- **Distractions hidden.** Links to blocked areas in the top bar and side menus are hidden, along with the "Search Facebook" box and the notifications bell. Clicking a link to a blocked page does nothing.
- **Messenger toggle.** By default Messenger stays usable so you can reply to buyers and sellers. Turn **Allow Messenger** off in the extension popup to block Messenger (facebook.com/messages and messenger.com). The Marketplace inbox (`facebook.com/marketplace/inbox`) keeps working either way.
- **Master switch.** Turn **Block Facebook** off in the popup to use Facebook normally without uninstalling.
- Logging in, account security checks, account settings and "Log in with Facebook" on other sites keep working.

## Install (load unpacked)

The extension isn't on the Chrome Web Store, so you load it from this folder.

1. Download this repository: click **Code → Download ZIP** on GitHub and unzip it, or run
   `git clone https://github.com/white-puma/justmarketplace.git`.
2. Open the extensions page:
   - Chrome: go to `chrome://extensions`
   - Brave: go to `brave://extensions`
3. Turn on **Developer mode** (toggle in the top-right corner).
4. Click **Load unpacked** and select the `justmarketplace` folder (the one that contains `manifest.json`).
5. Optional: click the puzzle-piece icon in the toolbar and pin **Just Marketplace** so its toggles are one click away.

Reload any open Facebook tabs after installing.

### Updating

Pull or download the latest code into the same folder, then click the **reload** icon on the Just Marketplace card in `chrome://extensions` (or `brave://extensions`).

## Settings

Click the extension's toolbar icon to open the popup:

| Setting | Default | What it does |
| --- | --- | --- |
| Block Facebook | On | Turns all blocking on or off. |
| Allow Messenger | On | Lets you open Messenger (facebook.com/messages and messenger.com) to chat with buyers and sellers. When off, Messenger links go to the Marketplace inbox. |

Settings sync across browsers signed in to the same Chrome/Brave profile.

## How it works

- `src/background.js` installs [declarativeNetRequest](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest) rules so any full page load of a blocked Facebook page is redirected to Marketplace before it renders.
- `src/content.js` handles navigation inside Facebook's single-page app (which doesn't reload the page): it blocks clicks on links to blocked pages, watches the URL and sends you back to Marketplace if you land somewhere blocked, and hides navigation for blocked areas.
- `src/rules.js` is the single list of allowed paths, shared by both.
- `popup/` is the toolbar popup with the two toggles.

To allow another Facebook path, add it to `ALWAYS_ALLOWED_PATHS` in `src/rules.js` and reload the extension.

## Known limits

- With **Allow Messenger** on, Messenger is fully open, including personal chats. Facebook doesn't mark which conversations are Marketplace ones in a way the extension can rely on, so it can't hide only personal chats. If you only need Marketplace chats, turn Messenger off and use the Marketplace inbox.
- Hiding the notifications bell and Messenger button relies on English labels in Facebook's interface. Blocking itself works in any language.
- Facebook changes its page layout often. If something blocked starts showing in the Marketplace page, please open an issue.
