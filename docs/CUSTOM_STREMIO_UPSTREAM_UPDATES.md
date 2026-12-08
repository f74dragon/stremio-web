# Upstream source updates

## December 8, 2026: v6.2.0 migration plan

Status: **Implemented as an alpha.5 candidate; acceptance pending.** Authorized
December 8, 2026. The alpha.4 source is pushed as
annotated tag `custom-stremio-alpha.4-fallback-2026-12-08`; a verified Git bundle,
signed update manifest, installer and checksums are saved in
`.core-build/backups/pre-upstream-2026-12-08/`. The installed alpha.2 and its data
remain untouched. Work is on `codex/upstream-v6.2.0` in this checkout.

Baseline: 56 suites / 416 tests, lint, distributed Core smoke and isolated alpha.4
packaged runtime passed. The integrated candidate passes 57 suites / 424 tests,
TypeScript, lint (zero errors; inherited upstream warnings remain), frozen Windows
dependency installation, browser/desktop production builds, and packaged runtime.
The Core build passes 428 Rust unit tests, 2 additional tests and 18 doctests.
The following execution record supersedes the planning baseline below.

### Execution record and remaining acceptance

- Integrated the exact target release with Git ancestry retained on
  `codex/upstream-v6.2.0`. `development` remains the pre-migration source until
  acceptance passes. No binaries are published, no installer has been run over
  the real installation, and installed alpha.2/profile/download data are untouched.
- Adopted the upstream Details, router, profiles, player and Settings foundation;
  custom source search/sort/filter, preferred addon, provider checks/cancel,
  persistent downloads, episode selection, health, history, and file-size badges
  are attached to that interface. The fork's manager is the single Downloads route.
- Ported Core to `0.69.5-custom.1`, including account-owner validation for external
  playback observations. Legacy unowned observations remain local resume data and
  require a new playback launch before account sync. Profile/PIN changes stop the
  custom poller; locked profiles no longer bypass the gate through Downloads.
- Added a privacy patch: Core network errors no longer log account request bodies
  or addon URLs. Core provenance records both overlays. A synthetic old-Core
  storage fixture loads in the new Core with its Continue Watching state intact;
  this is not proof that every newer store can be safely downgraded.
- Kept Node 24.19.0, Electron 45.0.0 and the existing personal signing identity.
  Adopted pnpm 11.8.0. Exact non-registry HLS/subtitle dependencies are local pins
  with source hashes/licenses, rather than disabling pnpm's transitive-source
  checks. Only Electron's reviewed install build is allowed.
- Packaged checks use isolated profiles/media and synthetic providers: actual
  single-title UI download and exact bytes/episode identity, batch selection and
  cancellation, new video-engine fixture decode, readable sizes at 840px, health
  and limited resets, authenticated backend/IPC boundaries, tray/second instance,
  crash recovery, service restart, close-to-quit, and app relaunch. Native captures
  of Details, source cards, health and player were inspected. Missing fixture art
  and blocked external services are deliberate test conditions.
- Production builds retain two bundle-size warnings; lint retains inherited
  warnings. Remote CI is not yet verified. The official native mpv/shell features
  are not emulated by Electron; real subtitles/language preferences, Live TV,
  Supporter-only and account-dependent features require attended acceptance.
- Built the signed local alpha.5 candidate from clean merge commit
  `949443e05cdeeb807c14e55726f35d051ab336dc`. Independently verified the pinned-key
  Ed25519 signature, installer/executable/ASAR/helper hashes, source/Core provenance,
  licenses and exclusion of development/profile/key material. The exact installer
  payload passes both native runtime modes, with advancing video time and no
  unhandled renderer/worker errors. Outputs remain local under
  `dist/windows-installer/`; the follow-up commit records verification only and
  does not change the candidate's source identity. The alpha.4 backup checksums
  still match after packaging.
- **Open gates:** real provider/account/MPC-HC and second-client sync (including
  rewind, completion, next episode and profile switches); installed alpha.4 to
  alpha.5 upgrade and forced-failure recovery in a disposable Windows environment;
  then installed-version/health/media retention confirmation. Earlier alpha.2/3
  updater acceptance is historical evidence, not a rerun for this candidate.
  This machine has a real installation and no disposable Windows sandbox; the
  registration-test guard must not be bypassed. Do not merge to `development`
  or call this fully accepted until these gates pass.

### Using the maintenance tools

```powershell
pnpm upstream:check
pnpm upstream:plan -- --tag v6.2.0
pnpm upstream:verify
# Optional rebuild/native checks (Docker/Windows required respectively):
pnpm upstream:verify -- --core --native
```

`upstream:check` only looks up public official release metadata. `upstream:plan`
validates the fixed published tag, fetches a scoped inspection ref, and writes an
ignored comparison report under `.core-build/`; it preserves branch, files and
index, including a dirty checkout. Offline/rate-limit/bad-tag/no-update/new-release
and dirty-tree cases are covered by tests. Neither command merges, installs or
restarts anything. `upstream:verify` runs the regression/build checks and deliberately
excludes installer-registration tests. `pnpm desktop:update` remains the clean,
committed-source signed local bundle build. Keep the manifest and setup adjacent;
an app update is imported and restarted deliberately rather than applied on Quit.

### Recovering this migration

The pushed fallback tag points to source
`9d1025f5b2a245a3e14183d1a26a647d147ed3d0`. Local
`.core-build/backups/pre-upstream-2026-12-08/source.bundle` has passed
`git bundle verify`; the adjacent alpha.4 setup, signed manifest and checksums are
also retained. Inspect the tag or create a recovery branch from it rather than
resetting current work. This source/installer backup is **not** a snapshot of the
user's live profile/media. Before deliberate installation, retain the updater's
matching app/data backup. After newer Core writes profile data, restore a matching
app/profile/store pair if recovery is needed; never force a downgrade into those
newer stores. Ordinary personal update validation rejects version downgrades.

### Target and verified comparison

| Item | Planning baseline |
| --- | --- |
| Current fork source | `9d1025f5b2a245a3e14183d1a26a647d147ed3d0` on `development` |
| Current personal desktop release | `0.1.0-alpha.4`; installed version must be checked separately before execution |
| Target official release | [`v6.2.0`](https://github.com/Stremio/stremio-web/releases/tag/v6.2.0), released December 7, 2026 |
| Fixed target source | `a3ce992e32a6317be6e6cfb4269fe4dc108016b6` |
| Inspection ref | `refs/remotes/upstream/releases/v6.2.0` (fetched with `--no-tags`; no merge) |
| Shared ancestor | `87ccc591dfeded23de2fde0820e4e277edc88749` |
| Commits absent on the other side | 50 fork-only / 1,763 upstream-only |
| Changes from shared ancestor to target | 946 paths; 44,066 insertions / 9,556 deletions |
| Fork changes from shared ancestor | 221 paths; 25 also changed upstream |
| Last recorded regression result | 56 suites / 416 tests plus packaged runtime checks for alpha.4; rerun before implementation |

The 25 overlapping paths include deleted/replaced paths; this is **not** a merge
conflict count. The machine-readable inspection is in ignored
`.core-build/upstream-v6.2.0-planning-audit.json`. Counts describe the source
baseline above, not the completed integration or later documentation commits.

The target [package metadata](https://github.com/Stremio/stremio-web/blob/v6.2.0/package.json)
and fetched source establish these changes:

| Area | Current fork | Target / consequence |
| --- | --- | --- |
| Core | `0.58.0-custom.1`, vendored | `0.69.5`; preserve external-playback behavior against the newer state/action model |
| Video | `0.0.79` | `0.3.0`; verify playback, subtitles, media dependencies, and Electron compatibility |
| React | `18.3.1` | Still `18.3.1`; a React major upgrade is unnecessary for this migration |
| Navigation | Existing router/view configuration | React Router / React Router DOM `6.30.0`, new router paths and route lifecycle |
| Title UI | `src/routes/MetaDetails/` | `src/routes/Details/` with new hero, panels, stream cards, and episode picker |
| Downloads | Fork-owned backend/library UI | Upstream also has `src/routes/Downloads/` and streaming-server download actions; resolve ownership deliberately |
| Profiles | Existing account-based custom sync | Upstream profile/PIN/session gating; verify identity and stop stale playback writes on switch/lock |
| Package manager | pnpm `10.33.2` | pnpm `11.8.0`, declared engine `>=11`; regenerate one coherent lockfile |
| Build Node | Tested `24.19.0` | Upstream `.nvmrc` says 22, engine `>=22`; retain our tested pin if dependency/tool compatibility passes |
| Web updates / shell | Atomic personal bundles, narrow Electron bridge | Workbox web updates and WebView2/Qt-oriented shell; keep packaged updates atomic and capabilities truthful |

### Scope and decisions

Adopt the fixed v6.2.0 frontend as the destination architecture, carrying our
custom behavior into its current components. Do not keep two competing title
pages, or take the old customized UI wholesale over the new upstream UI. Use a
normal upstream integration with small, reviewable follow-up commits; preserve
ancestry so the next comparison starts from this release. Narrow backports are a
fallback for a blocked feature, recorded explicitly rather than called a complete
v6.2.0 upgrade.

The aim is the complete applicable Web feature set, including changes accumulated
before v6.2.0. [The v6.1 announcement](https://blog.stremio.com/stremio-tech-update-90-stremio-desktop-and-stremio-web-update/)
covers the redesigned Details/Settings, Board Spotlight, and other earlier work.
[The v6.2 announcement](https://blog.stremio.com/stremio-tech-update-92-subtitle-auto-sync-and-many-other-features/)
covers the player clock, finish time, loading statistics, preferred/secondary
languages, and subtitle auto-sync. Keep normal upstream account/Supporter
eligibility checks. Features implemented in the official native shell/player
need separate capability review; updating Web code does not give Electron or
MPC-HC every official Windows-native feature.

Preserve the personal app identity, signing key, renderer origin, profile/data
paths, backend ownership/authentication, and explicit local update delivery.
Keep public publishing and binary uploads disabled. The currently installed app
and its active transfers stay usable during development using separate test
profiles and ports. Do not run installer-registration tests over the user's
installation. Source/data recovery and update installation remain separate steps.

### Execution phases and completion gates

#### 0. Capture the working baseline

- Recheck Git changes and actual installed desktop version; preserve any intervening
  user work. Record versions, source/Core hash, and the current dependency locks.
- Rerun the current frontend/backend tests, lint, Core/WASM smoke check, and
  isolated packaged runtime. Record existing warnings separately from new failures.
- Retain alpha.4 source and its usable signed update/setup as the recovery baseline.
  Check that the personal update identity is available without displaying or
  copying private key material into the repository.
- Create `codex/upstream-v6.2.0` in an isolated integration checkout/worktree when
  execution begins. Revalidate the exact target commit; newer releases discovered
  during work go into a later update rather than silently moving this target.

Gate: reproducible baseline, isolated data roots, and recoverable current app.

#### 1. Integrate the foundation and dependency graph

- Perform the source integration on the isolated branch. Resolve build/config
  conflicts first; preserve custom scripts, backend dependencies, desktop identity,
  licenses, provenance, and the personal-only CI rules.
- Adopt upstream routing/Core-provider/platform layout and required dependencies.
  Pin pnpm `11.8.0` consistently in package metadata and CI; validate it with the
  existing Node pin before deciding whether a Node change is necessary.
- Generate the lockfile through the selected package manager; preserve the backend's
  independent npm lock. Test frozen clean installs, including Windows.
- Keep Electron/runtime upgrades separate unless the target player or security
  review demonstrates a requirement. Do not refresh unrelated dependencies merely
  because newer versions exist.
- Prevent upstream service-worker/update reloads in packaged mode; keep the browser
  build's normal upstream behavior. Maintain worker/WASM loading, CSP, navigation
  restrictions, and narrow IPC without emulating a generic WebView2/Qt transport.

Primary files: `package.json`, `pnpm-lock.yaml`, `.nvmrc`, `webpack.config.js`,
`.github/workflows/`, `src/App/`, `src/router/`, `src/core/`,
`src/common/Platform/`, and desktop protocol/preload only as needed.

Gate: clean dependency installation and production boot of upstream routing/Core
inside the isolated desktop host; no claim of restored custom sync yet.

#### 2. Restore and verify the Core/playback contract

- Inspect Core `0.69.5` source and supported actions at its exact provenance commit.
  The upstream Details callback dispatches `MetaDetails.ExternalPlayerProgressChanged`
  with a time value; do not assume this covers our app-wide position/duration,
  background metadata, persistence, and episode-advancement requirements.
- Prefer a supported upstream action only if real tests establish the full existing
  contract. Otherwise port the smallest external-playback overlay to the target
  Core and vendor a reproducible `0.69.5-custom.1` archive with license/provenance.
  Keep Core vendored either way so ordinary builds need no Rust/Docker.
- Update the pinned Core source/build recipe, Rust/wasm-bindgen tools only as
  required, smoke check, package integrity, and action/types adapters together.
- Preserve exact verified download/episode identity, opt-in, backward seeks,
  pause/resume, 90% completion, canonical released-next-episode rules, temporary
  history versus library membership, and account API retry/acknowledgment handling.
- Verify root-account versus active-profile identity in the new Core. Stop sync,
  clear stale in-memory metadata/status, and cancel or reject in-flight writes on
  profile/account switch, PIN lock, sign-out, or native-player conflict. Attribute
  observations to the playback session's verified owner; unowned/ambiguous legacy
  observations must not be replayed into a newly selected profile. Separate ledgers
  and metadata caches by the proven identity and test a switch during a pending write.
- Inspect copied legacy Core storage for upgrade behavior; do not assume unchanged
  backend store versions mean the Electron/Core profile can safely be downgraded.

Primary files: `core-patches/`, `scripts/build-custom-core.*`,
`scripts/package-custom-core.cjs`, `scripts/smoke-custom-core.cjs`, `vendor/`,
`src/customStremio/externalPlaybackSync.js`, `useExternalPlaybackSync.js`,
`stremioMetaItemSnapshot.js`, `src/core/`, and relevant regression tests.

Gate: real Core/storage/account-mock and distributed WASM tests pass on the new
dependency; no cross-profile writes or metadata contamination. This gate blocks
release, even if the interface renders correctly.

#### 3. Reattach downloads to the new interface

- Use upstream `Details`, hero/panel, stream cards, and episode navigation as the
  presentation base. Port preferred-addon ordering, source search/sort/filter,
  AllDebrid/Real-Debrid checks and cancellation, readable size badges, and accurate
  request errors through focused hooks/components.
- Reattach title-specific records, Play Download, and multi-episode selection,
  source assignment, cached/readiness rules, progress, cancellation, and draft
  recovery. Verify exact selected torrent file/episode with the newer Core; the
  upstream unindexed-torrent fix and our batch payload must agree.
- Make the fork's persistent download manager the single `/downloads` destination
  in this personal app, including library/history/settings/health. Route custom
  Download buttons to our authenticated backend. Keep upstream streaming-server
  downloads distinguishable only where their separate playback requirement is
  actually needed; never silently create the same job in both engines.
- Integrate navigation/route exports explicitly: upstream TSX and our JS Downloads
  entries can otherwise resolve to different components depending on import order.
  Retain compatibility for saved title and download links under React Router.
- Preserve FIFO/concurrency, retries, exclusive destinations, alternate copies,
  retained partials, safe resume/deletion, history browsing, player selection,
  health checks, limited resets, and both close preferences.
- Keep local media device-wide rather than silently moving existing records into
  profiles. Respect upstream PIN/session gating: its `/downloads` bypass must not
  expose provider settings, resets, destructive actions, or account-sync writes
  while a profile is locked. Confirm local playback and gating behavior with fixtures;
  describe the device-wide library clearly where users need that distinction.
- Adapt signed-out Home resume without duplicating signed-in native Continue
  Watching. Reconcile the app-scoped playback-sync service with the new Core provider
  and route lifecycle so navigation does not start duplicate pollers.

Primary files: `src/routes/Details/`, `src/routes/Downloads/`,
`src/customStremio/`, `src/router/routerPaths.tsx`, `src/App/`,
`src/components/MainNavBars/`, newer navigation components, and Board integration.
Backend changes are limited to proven compatibility/session-attribution needs.

Gate: a complete single-title and batch download round trip, error recovery,
profile gating, and all retained custom controls work in the new UI.

#### 4. Verify upstream features, desktop capabilities, and visual quality

- Check the complete target release's applicable Board/Discover/Details/Settings,
  profile selection, library, player, subtitles/audio, and Live TV flows. Test
  supported features with realistic fixtures rather than only a successful boot.
- Report native-shell-only or account-dependent features accurately. Do not expose
  unsupported mpv/audio-passthrough/native-cache controls as functioning Electron
  features. Preserve normal MPC-HC use without claiming the Web subtitle-sync UI
  controls MPC-HC.
- Reconcile upstream quit-on-close settings with our persisted desktop preference;
  present one effective control with clear scope. Retain tray/reopen/single-instance
  ownership and graceful shutdown semantics.
- Visually review desktop and narrow layouts, window scaling, light/dark themes
  where available, long filenames/titles, large episode lists, keyboard focus,
  dropdowns/dialogs, scroll restoration, loading/empty/offline/error states, and
  cancellation. Keep our controls consistent with upstream's new design.
- Review incoming URLs/addon trust, local-service selection, redirect rules, CSP,
  media/worker access, updater isolation, and credential/log redaction after integration.

Gate: native packaged screenshots and behavior checks show usable controls without
clipping/duplicate navigation; security/capability boundaries remain enforced.

#### 5. Add a repeatable upstream maintenance workflow

Implemented commands (the original gate specification is retained here):

- `desktop/upstream-baseline.json`: record schema version, official repository,
  integrated tag and full commit, Core provenance/custom overlay identity, and
  verification date. Keep this separate from the desktop version and signing key.
- `pnpm upstream:check`: on-demand public release lookup, compare against that
  baseline, and report current/new versions plus official changelog links. Handle
  offline/rate-limited responses clearly. No account token, dependency install,
  app restart, source replacement, or scheduling is needed.
- `pnpm upstream:plan -- --tag <fixed-tag>`: validate the explicit official release,
  fetch only scoped inspection refs, and write an ignored report with full commits,
  merge base, counts, overlapping paths, dependency and Core/shell risk flags.
  Preserve branch, working files, and index; fail clearly on unexpected targets.
- Provide a single documented verification entry point using the existing meaningful
  test/build scripts, with optional expensive Core/native suites. Prevent a helper
  from invoking installed-registration tests over a real personal installation.
- Keep `pnpm desktop:update` as the existing clean-source signed local build. The
  maintenance workflow proposes source updates; the app updater verifies/installs
  the resulting bundle after explicit restart. Neither automatically merges or
  publishes code. In-app release notifications are optional later polish.

Gate: test no-update/new-release/offline/bad-tag and dirty-worktree paths; comparison
does not alter source or expose secrets. A later update can follow the recorded
baseline rather than reconstructing this audit.

#### 6. Complete acceptance and deliver the personal update

- Run the updated full suite (baseline was 56/416; count can legitimately change),
  focused backend integration, full lint/translation/type checks appropriate to
  the new TSX, frozen installs, browser/desktop production builds, release preflight,
  Core tests/WASM smoke, and packaged runtime. Do not adopt upstream's warning
  allowance as permission for new custom-code warnings.
- Use synthetic providers, metadata, streaming sources, copied profile fixtures,
  and temporary media roots for automated checks. Verify multi-episode creation,
  alternate copies, interruption/Range resume, exact final bytes, history, safe
  deletion, session/profile changes, and unavailable services.
- Test installed alpha.4-to-candidate and failed-upgrade recovery in a disposable
  Windows environment/profile that cannot replace the real installation. Preserve
  login/profile fixtures, records, history, settings, opaque provider state, partial
  and completed media, and desktop close preference. Exercise tampered/wrong-signer
  bundles, cancellation, forced-shutdown refusal, unsupported schemas, and downgrade
  rejection. Any schema change requires an explicit backup/migration/recovery design
  and corresponding signed compatibility update before release.
- Reserve real account/provider/MPC-HC plus second-client testing for an attended
  acceptance session: partial progress, rewind, completion, cross-season next
  episode, sign-out/profile changes, native-player conflict, and service restart.
  Document any live checks still outstanding instead of calling them passed.
- Update tracker/release notes and commit each completed phase. Push the tested
  integration branch; bring it into `development` only after its gates pass and
  preserve a recoverable alpha.4 source point. Confirm the clean committed tree.
- Use the next unused personal version (expected `0.1.0-alpha.5`; recheck before
  building), preserve the update key/identity, run `pnpm desktop:update`, and
  independently verify signatures, source commit, and installer/component hashes.
  Leave setup and signed metadata adjacent. Publish/upload no binaries.
- Import through App → App updates for a deliberate installation after active
  work is saved. Validate the actual installed version, health, old records/media,
  tray/quit, and one new download. Keep the previous app/data backup. If the candidate
  has already written migrated profile data, restore a matching app/data pair
  deliberately; never automatically run old code over newer stores.

Gate: applicable upstream features and retained custom behavior are verified, the
signed bundle is reproducible, and remaining attended checks are stated explicitly.

### Start order and definition of done

Execute phases 0 → 1 → 2 → 3 → 4 → 5 → 6. Foundation and Core may need short
iterations together; preserve checkpoints rather than pretending a partially
restored application is releasable. Core/profile ownership, custom download
round trips, and installed-data retention are mandatory release gates.

Done means the fixed upstream release is integrated with traceable ancestry,
custom features remain functional, supported new features work in our actual host,
profile boundaries hold, automated/attended results are recorded, and a verified
personal local update plus a simpler future-maintenance workflow are ready.

Open technical questions are assigned to phase gates, not deferred to user prompts:
the exact Core action/overlay choice (2), profile identity/ownership (2–3), required
video/native capabilities (1/4), and any genuine storage migration (2/6). The user
only needs to initiate execution later and participate in the final live acceptance
and installation when ready. No implementation work is authorized by this plan alone.

## October 25, 2026 audit

The official remote is `https://github.com/Stremio/stremio-web.git` (`upstream`);
the fork is `https://github.com/f74dragon/stremio-web.git` (`origin`). Official
source refs were fetched for this audit without merging, checking out, replacing
dependencies, changing the current branch, or pushing.

| Reference | Commit |
| --- | --- |
| Current fork HEAD | `ed8cd5147b456d761c3b6ca8a44870c97f1ab9fb` |
| Pre-packaging source checkpoint | `bf0863a1b9f207f064b9372d63b1bffae50f7fec` |
| Shared ancestor with latest upstream release | `87ccc591dfeded23de2fde0820e4e277edc88749` |
| Upstream `v5.0.0-beta.37` | `7cb99620c543acb9888427dbbaf6eb172138e54a` |
| Latest published upstream `v5.0.0-beta.43` | `7a54709a60c6bb840b262ecaf97d874a02b23533` |
| Fetched upstream development tip | `7030b128af43afddd05d906025ecd6d99743f554` |

The shared ancestor is May 19, 2026, 18 commits after `beta.37`. A package version
label alone therefore overstates or understates the actual source baseline.
`git rev-list --left-right --count HEAD...v5.0.0-beta.43` reports 43 fork-only
commits and 648 upstream-only commits. Upstream changes 434 paths since the
shared ancestor; the source checkpoint changes 157, with 17 changed on both
sides. This is an overlap count, not a claim that Git has 17 merge conflicts.
The fetched development branch is three commits ahead of the released tag;
target a fixed release, not a moving branch, for a future integration.

## Findings and integration decision

Keep the tested current source/custom Core for the first local packaging alpha.
Do not silently merge all upstream changes as part of release-foundation work.
Upstream adoption is a separate migration with these review points:

| Area | Evidence and required treatment |
| --- | --- |
| Custom Core/account progress | Upstream release uses Core `0.65.1`; we use the vendored `0.58.0-custom.1` action extension. Port the overlay and run actual Core/storage/account-mock tests before replacing it. |
| External playback | Commit `0071d4e68` dispatches `ExternalPlayerStreamOpened`. This records the selected external stream; it is not evidence that arbitrary MPC-HC position/duration sync replaces our tested extension. Review action support and completion/rewind semantics together. |
| Routing and native shell | Upstream adopts React Router, changes the shell capabilities/init handshake, and changes remote streaming-server selection. Our future Electron bridge must stay narrow and must not impersonate WebView2/Qt transports. |
| Trust and incoming URLs | `2cf552508` and `9fdb496e3` introduce confirmation for incoming/untrusted streaming-server URLs; `8a37f050b` adjusts addon trust/config UI. Review/backport these before public distribution. They are not included by this audit. |
| Web updates | Upstream introduces `WebUpdateScreen`, Workbox window coordination, and automatic web reload/update handling. Desktop needs atomic app updates instead; packaged mode must disable the web service worker/update layer. |
| UI overlap | Both sides change MetaDetails/StreamsList, App routing, manifest/package/build files, and some shared navigation/settings paths. Preserve custom downloads, source search/filter/check cancellation, and existing UI fixes while integrating. |
| Toolchain/dependencies | Upstream `.nvmrc` is Node 22 with package engines Node >=22/pnpm >=11 and pnpm 11.8.0. This fork retains its pnpm 10.33.2 lock; Phase 1 updates the stale Node 20 `.nvmrc` to the actually tested Node 24.19.0 runtime. Use that pin for Windows CI; do not mix pnpm lock formats casually. Video moves from 0.0.79 to 0.0.101, with icon/translation changes and new React/Workbox dependencies. |

No complete dependency vulnerability audit, Core 0.65 port, or upstream merge is
claimed. Trust/URL migration, native bridge review, and the installed-app checks
in [the release contract](CUSTOM_STREMIO_WINDOWS_RELEASE.md) remain release gates.
The upstream release was verified on its
[official release page](https://github.com/Stremio/stremio-web/releases/tag/v5.0.0-beta.43).
Commit findings above were inspected from the fetched source.

## Repeatable maintenance workflow

1. Finish/checkpoint current fork work first. Record the current desktop version,
   source commit, vendored Core hash, and last passing tests. Use an isolated
   integration branch/check-out so the main packaging baseline remains recoverable.
2. Fetch official release refs. Record the exact target tag/commit and actual
   merge base; inspect commits, dependency changes, and paths overlapping custom
   work. Never treat version-label differences as a complete comparison.
3. Integrate one coherent area at a time. Resolve changes by preserving intended
   behavior, not wholesale taking one side. Keep fork code under `customStremio/`,
   `local-backend/`, and `desktop/` where practical. Make narrow backports traceable
   to the originating upstream commit and explain deviations.
4. For a Core update, inspect the current API/action surface, rebase/rework the
   source overlay, use the pinned build recipe, run the real Rust/storage/account
   mock tests, and regenerate the archive plus pnpm integrity. Preserve license
   and provenance. Ordinary frontend builds must still require no Rust/Docker.
5. Verify a frozen frontend dependency install (and backend lockfile when runtime
   packaging is implemented), frontend tests/lint/build, custom WASM smoke checks,
   source filtering/check cancellation, download/queue/history persistence,
   signed-in account progress/rewind/episode advancement, and installed Windows
   launch/recovery/update behavior. Report which live scenarios remain manual.
6. Bump our desktop version, retain upstream source attribution, generate/review
   the release artifacts, and update the project tracker with source hashes and
   actual results. Only then publish a new fork release through the approved
   binary-update channel. Automatic upstream merges or in-app source pulling are
   outside this workflow.

Useful read-only comparison commands after fetching:

```powershell
git merge-base HEAD v5.0.0-beta.43
git rev-list --left-right --count HEAD...v5.0.0-beta.43
git log --oneline --no-merges HEAD..v5.0.0-beta.43
git diff --shortstat HEAD...v5.0.0-beta.43
git diff HEAD...v5.0.0-beta.43 -- package.json webpack.config.js src/common/Platform
```

This procedure covers **getting updates from the actual source repository**.
Downloading/installing our already-tested Windows builds is a different feature;
neither workflow overwrites the other.
