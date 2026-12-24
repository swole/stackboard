import chromeManifest from './manifest.config'

// Firefox build (addons.mozilla.org): `npm run build:firefox` writes dist-firefox/ from the same source.
// This file derives the Firefox manifest from the Chrome one, so manifest.config.ts stays the single
// place for the name, version, permissions and keys both share. Only the differences live here:
//
// - background: Firefox has no extension service workers, so the same background.ts runs as an
//   event page (background.scripts, an ES module; crxjs's firefox mode writes the loader).
// - favicon permission: Chrome-only. The board shows its
//   monogram and emoji tiles instead (lib/favicon.ts), with no network request.
// - externally_connectable: Chrome-only. getstackboard.com can't message the add-on, so the share
//   page's "Add to Stackboard" and the /pro/thanks key hand-off fall back to their manual paths.
// - storage.managed_schema: Chrome-only. Firefox reads managed storage from enterprise policy
//   (policies.json "3rdparty"), with no schema in the manifest.
// - browser_specific_settings.gecko: the add-on id, the minimum version and the data collection
//   declaration AMO requires of new add-ons since 3 November 2025 (see DATA_COLLECTION below).
// - content_security_policy: Chrome's own default, spelled out. Firefox's default for Manifest V3 adds
//   upgrade-insecure-requests, which turns "Check links" for an http-only site (a router, a NAS) into an
//   https request that fails, so a live link would be listed as dead.
// - action.default_area: pins the Save button to the toolbar on install (Firefox only; Chrome has
//   no such key), so the save popup and "Stash this window" are one click away.

/**
 * What Stackboard may send off the computer, all of it optional (BUILD.md, "Data collection"):
 * - authenticationInfo: a Stackboard Pro license key, checked with Polar's license API when someone
 *   enters one, then every few days.
 * - bookmarksInfo: the titles and links of one space, sent to getstackboard.com/api/tidy (and on to
 *   Anthropic) when someone runs Tidy; "Check links" in clean-up, which asks each site on the board for
 *   its home page.
 * - technicalAndInteraction: the optional "Didn't get Pro?" answer, the labels on buy links (which
 *   button, plan state, version) and the computer's name beside a key ("Firefox on Windows").
 * Nothing is sent without the matching consent: lib/dataConsent.ts asks Firefox before the first send.
 */
const DATA_COLLECTION = {
  required: ['none'],
  optional: ['authenticationInfo', 'bookmarksInfo', 'technicalAndInteraction'],
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { background, externally_connectable, storage, permissions, action, ...shared } =
  chromeManifest as typeof chromeManifest & Record<string, unknown>

export default {
  ...shared,
  permissions: (permissions ?? []).filter((p) => p !== 'favicon'),
  action: { ...action, default_area: 'navbar' },
  background: { scripts: ['src/background.ts'], type: 'module' },
  content_security_policy: { extension_pages: "script-src 'self'; object-src 'self'" },
  browser_specific_settings: {
    gecko: {
      id: 'stackboard@getstackboard.com',
      // 140 is the first Firefox with built-in data collection consent (desktop) and the 140 ESR
      // line; tab groups (139) and storage.session (115) are older. Checked in 140.17.0esr.
      strict_min_version: '140.0',
      data_collection_permissions: DATA_COLLECTION,
    },
  },
} as unknown as typeof chromeManifest
