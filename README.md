# Simple YouTube Downloader

A minimal Manifest V3 Chrome extension that downloads the YouTube video you're currently watching, in the best quality YouTube serves as a single combined video+audio file.

This is a from-scratch rebuild, intentionally simple - see [CLAUDE.md](CLAUDE.md) for the full list of what it doesn't do.

## How it works

1. Reads the active tab's URL to get the video ID
2. Fetches the watch page and pulls `ytInitialPlayerResponse` out of the HTML
3. Picks the highest-quality progressive (combined video+audio) format YouTube offers
4. If that format's URL is signature-ciphered, fetches YouTube's player script and replays its decipher steps to recover the real URL
5. Hands the resolved URL to `chrome.downloads.download`

## Build

```sh
pnpm install
pnpm build      # outputs to dist/
pnpm watch      # rebuild on change
```

## Load in Chrome

1. Open `chrome://extensions`
2. Turn on Developer mode
3. Click "Load unpacked" and select the `dist/` folder
4. Open any YouTube video, click the extension icon, then "Download video"

## Limitations

YouTube only serves progressive (single-file) streams up to a few hundred p for most videos, and some videos have none at all - those aren't downloadable with this build. There's also no handling of YouTube's `n` parameter throttling, so downloads may be slower than ideal. If YouTube changes its page markup or signature-cipher algorithm, extraction will break until updated.
