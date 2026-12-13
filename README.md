# Hide Twitch Extension Overlays

<img src="icons/icon128.png" width="64" align="right" alt="">

A browser extension that keeps chosen Twitch extensions turned off on every stream, so you don't have to hide them by hand each time you open or reload a stream.

<p align="center"><img src="docs/popup.png" width="368" alt="Popup listing Twitch extensions, each with an on/off switch"></p>

## Features

- Lists every Twitch extension you've come across while watching streams.
- One switch per extension: turn it off and it stays hidden on every channel that uses it.
- Blocked extensions never load. They don't show up in the player or the extension dock.
- Runs only on `twitch.tv`. Your list is stored locally in the browser.

## Install

1. Download or clone this repository.
2. Open `chrome://extensions` (or `edge://extensions`, `brave://extensions`).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select this folder.

## Usage

1. Open any Twitch stream. That stream's extensions get added to the list.
2. Click the extension's icon in the toolbar.
3. Turn off the switch next to each extension you want gone. The current Twitch tab reloads to apply the change.

Blocked extensions stay off on every stream until you turn them back on.

## How it works

When a channel page loads, Twitch fetches that channel's installed extensions from its GraphQL API. `hook.js` runs in the page, wraps `fetch`, and removes blocked extensions from those responses before Twitch renders them. `bridge.js` keeps your block list in sync with the page and records the extensions it sees so the popup can list them.

| File | Purpose |
| --- | --- |
| `manifest.json` | Extension manifest (Manifest V3) |
| `hook.js` | Removes blocked extensions from Twitch's responses (runs in the page) |
| `bridge.js` | Syncs the block list and saves extensions it sees |
| `popup.html`, `popup.js` | Toolbar popup with the extension list and switches |
| `icons/` | Extension icons (`icon.svg` is the source) |
| `docs/` | Images for this README |

## Limitations

- If a streamer turns on a new extension while you're watching, it may appear until you reload the page.
- This relies on the format of Twitch's GraphQL responses. If Twitch changes it, blocking may stop working until this extension is updated.
