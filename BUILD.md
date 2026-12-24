# Building Stackboard for Firefox

Stackboard is a new-tab bookmark board (spaces of link stacks, saved as the browser's own bookmarks).
The Firefox add-on and the Chrome extension are built from this one source tree with Vite. The code is
TypeScript and React, bundled and minified by Vite (esbuild and Rollup), so this file gives the exact
steps that turn this source into the uploaded package.

## Requirements

- Node.js 24.14.0 and npm 11.9.0 (AMO's default review environment). Node 22 works too.
- Any OS. Checked on Windows 11 with Node 24.14.0 / npm 11.9.0 and Node 22.23.2 / npm 10.9.8: both
  builds were identical to the uploaded package, file for file.
- Nothing else: every build tool is an open-source npm package pinned in `package-lock.json`, and the
  build makes no network requests beyond `npm ci`.

## Build

```sh
npm ci
npm run build:firefox
```

The add-on is `dist-firefox/`, with `manifest.json` at its root. To compare with the uploaded package,
unzip the package into an empty folder and compare the two folders (`diff -r dist-firefox <folder>`).

`npm run build:firefox` runs `tsc -b` (type check only, writes no JavaScript) and then
`vite build --config vite.firefox.config.ts`, which:

- takes the manifest from `manifest.firefox.ts`, which derives it from the Chrome manifest in
  `manifest.config.ts` (same name, version, permissions and keys) and changes only what Firefox needs:
  the background script runs as an event page (`background.scripts`), the Chrome-only `favicon`
  permission, `externally_connectable` and
  `storage.managed_schema` are left out, `action.default_area` puts the button in the toolbar,
  `content_security_policy` is Chrome's default spelled out (Firefox's own adds `upgrade-insecure-requests`,
  which made "Check links" call live http-only sites dead), and
  `browser_specific_settings.gecko` carries the add-on id, `strict_min_version` 140.0 and the data
  collection declaration;
- writes to `dist-firefox/` (`npm run build` makes the Chrome extension in `dist/`);
- runs `firefox/locales.ts` after the bundle is written: it rewrites the copied
  `_locales/*/messages.json` so each store name stays within the 45 characters AMO's validator
  allows for a name (six languages get shorter names) and each summary says "Firefox" where the
  Chrome text says "Chrome", and removes `managed_schema.json` (Chrome only).

## Checks (optional)

```sh
npx web-ext@10.8.0 lint --source-dir dist-firefox
npx esbuild tests/firefox.test.ts --bundle --platform=node --format=esm --outfile=firefox-test.mjs
node firefox-test.mjs
npx esbuild tests/firefox-lib.test.ts --bundle --platform=node --format=esm --outfile=firefox-lib-test.mjs
node firefox-lib-test.mjs
```

`tests/firefox.test.ts` checks the locale rewrite and the built manifest; `tests/firefox-lib.test.ts` runs
the app's own code with Firefox's APIs stubbed and checks what is sent, and when. `web-ext lint` reports no
errors and six warnings, all expected:

- `KEY_FIREFOX_ANDROID_UNSUPPORTED_BY_MIN_VERSION`: the add-on is for Firefox desktop only (it needs
  the bookmarks API and a new tab page, which Firefox for Android doesn't offer), so there is no
  `gecko_android` entry.
- `UNSUPPORTED_API` (2): `bookmarks.onChildrenReordered`, which Firefox doesn't have. The code checks for
  it before use (`chrome.bookmarks.onChildrenReordered?.addListener`); Firefox reports each move instead.
- `UNSAFE_VAR_ASSIGNMENT` (3): inside libraries, React DOM's `dangerouslySetInnerHTML` support and
  emoji-picker-react's style tag (CSS text). Stackboard's own code never assigns HTML.

## What runs where

- `src/` is the app: the new tab page (`newtab.html`, `src/main.tsx`), the toolbar popup (`popup.html`,
  `src/popup.tsx`), the tab race's page (`race.html`, `src/race.ts`) and the background script (`src/background.ts`). One bundle serves Chrome and
  Firefox; the few differences are feature checks at run time (`src/lib/platform.ts`).
- Third-party code, all from npm at release versions: react, react-dom, zustand, @dnd-kit/core,
  @dnd-kit/sortable, @dnd-kit/utilities, lucide-react, emoji-picker-react. No remote code, no `eval`.
- Favicons: Firefox has no favicon API for extensions, so every link shows a letter tile. Nothing is
  fetched for icons. The emoji picker uses the system's emoji, so it fetches nothing either.

- Give Pro, get Pro (invite links) is off in Firefox: `src/lib/referral.ts` (`REF_OFF`) hides it and makes no
  call, because the invite page needs `externally_connectable`. Its code stays in the shared bundle.

## Network requests and data collection

The manifest declares `data_collection_permissions: { required: ["none"], optional: [...] }`.
Stackboard works fully with nothing sent. Three optional kinds of data are sent, each only after Firefox has
the person's OK for that data type (`src/lib/dataConsent.ts` calls `permissions.request` from the
click that starts the feature; declined, nothing is sent, and the board says so for all but the feedback
answer, which is thanked and dropped):

| Data type | Sent to | When |
|---|---|---|
| `authenticationInfo` | api.polar.sh (license API), getstackboard.com | A Stackboard Pro license key, when someone enters one, then re-checked every few days, and once more when they remove it, to free the computer's place; also sent with Tidy, which needs a key after the first free one |
| `bookmarksInfo` | getstackboard.com/api/tidy (and Anthropic, which sorts the links) | The name, titles and addresses of one space, when someone runs Tidy. With this OK on record, a plain GET to the same address asks whether Tidy is on, at most once a day once it has answered |
| `bookmarksInfo` | each site on the board | "Check links" in clean-up (Pro): when pressed, a request for the site's home page, and for /favicon.ico where that fails, the way a page loads an image, to find links that no longer load. Nothing about the answers leaves the browser |
| `technicalAndInteraction` | getstackboard.com/api/why, buy.polar.sh, api.polar.sh | An optional "Didn't get Pro?" answer; labels on buy links (which button, plan state, version); the computer's name beside a key ("Firefox on Windows", otherwise "A computer") |

AI pick (`src/lib/aiFile.ts`), which sends the page being saved, is Chrome only: `AI_PICK_OFF` keeps its
setting hidden and its server unasked in Firefox. A web search from the board goes to the browser's own
search engine through `search.query`. Pages opened in a tab by a click (Polar's checkout, the AMO page,
getstackboard.com/support) are ordinary navigation, and so is the page Firefox opens after the add-on is
removed (getstackboard.com/bye, with nothing added to the address). Bookmarks, settings and to-do lists stay in the
browser (bookmarks and `storage`; `storage.sync` follows the person's Firefox Sync settings).

Build from an empty folder holding only these files (as the source zip unpacks). Tailwind CSS scans
the project folder for class names, so extra files beside them can add CSS rules to the build.

## Packaging (maintainer)

```sh
sh firefox/package.sh [output dir]
```

It exports the committed files above with `git archive` (the source zip), builds them in an empty
folder with `npm ci` and `npm run build:firefox`, runs `tests/firefox.test.ts`,
`tests/firefox-lib.test.ts` and `web-ext lint`,
and zips that build with `web-ext build` (the add-on). Upload the add-on zip and, as its source code,
the source zip. Building from the export, never from a working tree, keeps the reviewers' rebuild
identical to the package.
