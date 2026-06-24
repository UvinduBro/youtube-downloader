# Stack
- pnpm
- Plain Manifest V3 Chrome extension - no build framework
- TypeScript (strict, let TypeScript infer return types)
- `chrome.*` APIs directly (Chrome-only, no cross-browser polyfill)
- `tsc` compiles `src/**/*.ts` to `dist/`; `scripts/copy-static-assets.mjs` copies `manifest.json`, `popup.html`, `popup.css`, and `icons/` into `dist/`
- Relative imports use explicit `.js` extensions (required by `moduleResolution: NodeNext`) even though the source files are `.ts`

# Code style
- Use early returns for readability and maintainability
- Use functional programming
- Use async/await whenever possible
- Use DRY with separation of concerns, prioritizing readability
- Minimize indentations
- Use `for-of` instead of `.forEach`
- Use modern browser and CSS features
- Avoid `window.` prefixes unless it increases readability
- Avoid `setTimeout` unless absolutely necessary
- Avoid comments unless absolutely necessary - prefer descriptive names
- Don't use em dashes - use regular hyphens
- If a callback arrow function has a typed param, don't annotate the type explicitly
- Avoid nested try/catch - flatten with early returns or extracted functions
- Apply parallel modifications whenever possible
- Prefer a `Set`/lookup map over a regex when matching a fixed list of literal characters - easier to read and avoids regex-literal escaping pitfalls (see `lib/sanitize-filename.ts`)

# Naming conventions
- Variables and functions: `camelCase`, full words (no abbreviations)
- Module-level constants: `SCREAMING_SNAKE_CASE`
- Exception: event handler first parameter is always `e`

## Variable prefixes
- Element: `el` prefix (e.g. `elButton`)
- Index: `i` prefix (e.g. `iItem`), or bare `i` when iterating in a for loop/higher-order function
- Boolean: `is` prefix (e.g. `isLoading`)

# Hardcoded values
- Strings: use enums; if no enum fits, use a descriptive `SCREAMING_SNAKE_CASE` constant
- Numbers: use a descriptive `SCREAMING_SNAKE_CASE` constant

# UI copy
- No full stops at end of messages
- Informal tone

# Dev workflow
```sh
pnpm install
pnpm build   # tsc + copy static assets -> dist/
pnpm watch   # tsc --watch (reload the unpacked extension manually after each build)
```
Load `dist/` as an unpacked extension at `chrome://extensions`.

# Known limitations
This is a deliberately minimal rebuild, not a port of the full-featured extension on the other branches of this repo. It only handles the single happy path:
- No playlists, subscriptions, subtitles, or multi-track audio
- No Firefox support
- Only downloads YouTube's progressive (combined video+audio) formats, which cap out well below 4K for most videos and don't exist at all for some videos
- No bypass for YouTube's `n`-parameter throttling, so downloads may be slower than ideal
- No SABR/CDN fallback chain - if the watch-page scrape or signature decipher breaks because YouTube changed something, there's no second path
