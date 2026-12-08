# Custom Stremio Project Tracker

## Project Goal

- This repo is a personal Windows-first customization of Stremio Web.
- The long-term goals are preferred-addon stream selection, one-click downloads, download progress UI, and opening completed downloads in MPC-HC.
- Normal Stremio behavior should be preserved wherever possible.

## Current Architecture Understanding

- `stremio-web` is the React frontend/client UI in this repo.
- Stremio account state, installed addons, and stream/meta data are not stored in this repo; they are loaded after login from Stremio backend/account services and addon services.
- Most UI work for this customization belongs in this repo.
- Real downloads, MPC-HC launching, and verified playback telemetry use the local backend/native integration layer.
- Account playback sync uses a narrow, tested Core extension because the pinned upstream action surface cannot accept external position/duration. Its source overlay and reproducible build are in `core-patches/` and `scripts/`.

## Current Architecture

`Stremio Web 6.2.0 + pinned custom Core -> authenticated local backend -> downloader/filesystem/MPC-HC`, packaged in the personal Electron Windows app with signed local update bundles.

## Important Files / Areas

- `src/routes/Details/Details.tsx` and `useDetails.ts`: Current upstream title model, hero, episodes and source integration.
- `src/customStremio/components/TitleSources/`: Preferred-addon ordering, source search/sort/filter, provider checks/cancel and custom download controls over upstream stream cards.
- `src/customStremio/useTitleDownloads.js`: Title records, saved batch draft, episode navigation and sequential batch-source selection.
- `src/routes/Details/Streams/Stream.tsx`: Upstream playable stream presentation, readable independent size badges and host capability checks.
- `src/routes/Downloads/CustomDownloads.js`: Single persistent local Downloads library, history, settings and connection health.
- `src/App/ProfileSessionGate.tsx`: Profile/PIN gating and app-wide playback poller lifetime.
- `src/customStremio/externalPlaybackSync.js`, `core-patches/`: Profile-owned MPC-HC progress through the vendored Core action.
- `src/router/routerPaths.tsx`, `src/components/MainNavBars/`: React Router routes and navigation.
- `src/routes/Settings/Settings.tsx`: Upstream application settings; local download settings remain in Downloads.
- `local-backend/`, `desktop/`: Authenticated transfer/player service, Electron lifecycle and personal updater.
- `desktop/upstream-baseline.json`, `scripts/upstream-maintenance.cjs`: Fixed source baseline and on-demand official update inspection.

Notes:

- `docs/` did not previously exist and is created with this tracker file.
- The October 24 dependency and playback-sync changes include intentional edits to `package.json` and `pnpm-lock.yaml`.

## Implementation Milestones

1. Project tracking document
2. Locate stream/title data flow
3. Preferred addon stream sorting/filtering
4. Add placeholder Download / Play Download buttons
5. Create local backend prototype
6. Implement real download manager
7. Add title-specific downloads panel
8. Add global downloads page
9. Add MPC-HC launch support
10. Add watched/unwatched integration
11. Package as Windows app

## December 8: v6.2.0 candidate implementation

- Authorized v6.2.0 integration on `codex/upstream-v6.2.0`. Fallback source pushed as `custom-stremio-alpha.4-fallback-2026-12-08`; verified bundle and signed alpha.4 setup copied under `.core-build/backups/pre-upstream-2026-12-08/`.
- Retested baseline: 56 suites / 416 tests, lint, Core WASM and isolated packaged runtime passed. Installed alpha.2 and real data are unchanged.
- Integrated the fixed official v6.2.0 source and new Details/router/player/profile architecture. Preserved the single custom Downloads route, source controls/provider checks, batch selection, history, health/recovery, alternate copies and desktop lifecycle.
- Ported Core to 0.69.5-custom.1 with session-owner validation and request-log privacy. Unowned legacy observations remain local resume data; new launches establish account-sync ownership. Locked profiles gate Downloads/settings and stop background sync.
- Verified: 57 suites / 424 tests, TypeScript, lint (zero errors; inherited warnings), frozen Windows install, browser/desktop production builds, distributed WASM and old-to-new synthetic Core storage. Core rebuild: 428 Rust unit tests, 2 additional tests and 18 doctests. Isolated packaged checks cover actual UI download bytes/episode identity, batch selection/cancel, synthetic video decoding, source-size layout, health/resets, IPC/auth, tray, crash/restart and shutdown.
- Added `pnpm upstream:check`, `upstream:plan -- --tag <tag>` and `upstream:verify` (optional `--core --native`), fixed baseline metadata, pinned media archives/licenses and personal-only CI restrictions. Inspection does not alter source or install updates.
- Delivery: personal alpha.5 signed local candidate built from clean merge commit `949443e05cdeeb807c14e55726f35d051ab336dc`. Independently verified Ed25519 signature, installer/component hashes, source/Core provenance and packaged attribution; the exact installer payload passes both native close/restart modes, including advancing video time and no unhandled renderer errors. Setup/manifest are adjacent in ignored `dist/windows-installer/`. Keep on the integration branch until attended and disposable installed-upgrade acceptance below passes. No public binary publication or automatic installation. See [execution and recovery details](CUSTOM_STREMIO_UPSTREAM_UPDATES.md).

## Current Status

- `1. Project tracking document`: Completed
- `2. Locate stream/title data flow`: Completed
- `3. Preferred addon stream sorting/filtering`: Completed for the planned scope (`Milestones 3A-3A.1`; preferred ordering and persistent original Stremio addon-filter state implemented)
- `4. Add placeholder Download / Play Download buttons`: Completed and superseded by the real record-aware Download and Play controls
- `5. Create local backend prototype`: Completed and superseded by the persistent local download backend
- `6. Implement real download manager`: In progress (`Milestones 6A-6O.2` real downloads, persistence, retry/resume, FIFO scheduling, queue controls, concurrency settings, hybrid provider availability, provider-aware download safety, resolver HEAD fallback, safe local-media deletion, bulk selection/deletion, permanent history persistence/browsing, library search/sorting, and automatic multi-episode source selection implemented)
- `7. Add title-specific downloads panel`: Completed for the planned panel scope (`Milestones 7A-7B`; later shared file-management actions remain tracked under the download manager)
- `8. Add global downloads page`: In progress (`Milestones 8A-8C.3` implemented, including archive-wide cursor pagination and date filtering)
- `9. Add MPC-HC launch support`: Completed for the planned scope (`Milestones 9A-9C`; panel playback, stream-row playback, and persistent in-app player selection implemented)
- `10. Add watched/unwatched integration`: Completed for the planned scope through `Milestone 10E`; automated checks pass and the user reported the live playback/sync flow working after the UI/crash fixes. Detailed clean-install and recovery checks remain part of packaging acceptance.
- `11. Package as Windows app`: In progress (Phases 1-4 personal-use implementation/checks complete; installed-account acceptance remains)

## Agent Rules

- Keep tasks small.
- Do not rewrite large areas of the app.
- Prefer minimal, reversible changes.
- Update this file after every meaningful change.
- Before changing code, identify the exact files that need edits.
- Do not touch `stremio-core` unless a future step proves it is necessary.
- Do not implement downloads in the browser directly; downloads/player launching need a local backend/native layer later.
- Preserve normal Stremio functionality.

## Next Recommended Step

Finish v6.2.0 candidate acceptance before merging `codex/upstream-v6.2.0` into
`development` or replacing the real installation. The candidate's automated checks
pass; the installed alpha.2 and real downloads have not been changed.

1. In a disposable Windows environment, validate installed alpha.4 → alpha.5 and
   forced-failure recovery with synthetic profile, provider state, history and
   partial/completed media. This machine's real-installation test guard stays on.
2. Attend a real account/addon/MPC-HC and second-client session: progress, rewind,
   completion, next episode, sign-out/profile/PIN changes and service restart.
   Check real subtitle/language, Live TV and eligible account features separately;
   official native-shell-only controls are not provided by Electron/MPC-HC.
3. Record the results, merge the accepted source, then deliberately import the
   signed local update and confirm installed version/health and retained media.
   Keep matching app/data recovery backups; source tags alone do not back up data.

The pushed alpha.4 fallback tag and verified local bundle/setup remain available.
Earlier alpha.2/3 updater acceptance is not a substitute for this Core migration's
installed acceptance. Remote CI status is unverified. Personal use only: no public
binary publishing, feeds or unattended installation.

## October 25: Windows Release Foundation (Phase 1)

- Status: Completed; user approved Phase 1 only. No desktop launcher, installer, publishing, or automatic updater is included in this phase.
- Completed: captured the existing tracked and non-ignored untracked source in checkpoint `bf0863a1b9f207f064b9372d63b1bffae50f7fec`, retained at `refs/checkpoints/windows-phase1-2026-10-25`. The current branch, HEAD, staged files, and working files were preserved. An additional source archive and its SHA-256 manifest are in ignored `.core-build/release-foundation/`.
- Reviewed: fetched official upstream development and releases through `v5.0.0-beta.43` without merging. The shared base is `87ccc591dfeded23de2fde0820e4e277edc88749`; upstream has 648 commits absent from HEAD and changes 434 paths from that base. Seventeen paths overlap the checkpoint's custom changes. The Core dependency advances to 0.65.1 upstream; our tested 0.58.0 custom playback extension must be deliberately ported and revalidated before adopting that dependency.
- Implemented: isolated `Custom Stremio` desktop identity/version metadata (`0.1.0-alpha.1`), stable shared data-directory resolution, versioned backend health/compatibility checks, and `pnpm verify:release` with a clean-tree release gate. `.nvmrc` now pins the tested Node 24.19.0 runtime alongside the existing pnpm 10.33.2 pin.
- Documented: `docs/CUSTOM_STREMIO_WINDOWS_RELEASE.md` covers persistent profiles/data retention, process ownership versus compatibility, packaged-origin/security boundaries, and safe update requirements. `docs/CUSTOM_STREMIO_UPSTREAM_UPDATES.md` records exact source refs, integration risks, and the repeatable upstream-update workflow. The tested custom Core is retained for the first local alpha; trust/URL fixes and the larger Core/router/shell migration remain explicit pre-distribution review work.
- Verification: frozen offline dependency install passes; all 50 suites / 390 tests pass, including an actual isolated backend health request, old/incompatible service rejection, custom/fallback data roots, and loading existing record fixtures without a migration. Frontend and all new/changed foundation code pass ESLint. Production build passes with its three existing bundle-size warnings. Release metadata/Core-hash preflight passes; `--require-clean` correctly rejects the current uncommitted source tree. The current branch/HEAD and real staging index remain unchanged.
- Runtime isolation: tests used a temporary backend data directory and owned test process; existing accounts, provider credentials, media, and development processes are untouched. An already-running old backend will still report `version: dev` until restarted; Phase 2 must handle that explicitly rather than reuse/kill it silently.

| Windows phase | Status |
| --- | --- |
| 1. Release foundation and upstream audit | Completed |
| 2. Desktop launcher and backend lifecycle | Completed |
| 3. Windows installer and isolated-profile checks | Completed locally; VM validation is optional for personal use |
| 4. Personal app updates and A -> B upgrade test | Completed locally |
| 5. Installed-app playback/sync/recovery acceptance | In progress; alternate-source/recovery and health controls verified locally, personal alpha.4 acceptance and live playback/sync checklist remain |

### Git Backup and CI

- The user requested committing/pushing the current work to the existing fork, `https://github.com/f74dragon/stremio-web.git`, on `development`. Origin was fetched and matched the audited local HEAD before preparing the commit. The local checkpoint/archive remains an additional recovery option.
- The push includes the completed playback/Core, UI/source-control, test-dependency, and Windows Phase 1 work. Local build output, temporary checkpoints, development TLS keys, and installed dependencies remain ignored.
- Completed: implementation commit `5a78392c05bc655bcd212ba3bc6e83988068193d` was pushed to `origin/development`. `pnpm verify:release --require-clean` passes on the committed source. The earlier 50-suite / 390-test, lint, and production-build results remain the local validation baseline; remote CI results are not yet verified.
- Fixed the Build workflow to install the backend's locked dependencies before its new integration test, use a frozen frontend lockfile, and run the clean-source release-foundation check. A normal source push does not create a Windows installer release; Phase 2 remains next.

## December 8: Upstream v6.2.0 planning record (superseded by execution above)

- Original planning checkpoint: documentation-only work was saved in `06dc8d7`. The user subsequently authorized backup and implementation; the current candidate/acceptance status above is authoritative.
- Target: official `v6.2.0`, commit `a3ce992e32a6317be6e6cfb4269fe4dc108016b6`, against fork baseline `9d1025f5b2a245a3e14183d1a26a647d147ed3d0` / personal alpha.4. The comparison has 50 fork-only and 1,763 upstream-only commits, 946 upstream-changed paths from the shared ancestor, and 25 paths changed on both sides. These are inspection counts, not trial-merge conflict counts.
- Reviewed: target Core `0.69.5`, video `0.3.0`, React Router `6.30.0`, pnpm `11.8.0`, replacement `Details` UI, upstream Downloads, and profile/PIN gating. The current custom Core is `0.58.0-custom.1`; a native external-player callback alone does not prove equivalence with the background MPC-HC sync contract.
- Planned phases: capture/retest recovery baseline; integrate foundation/dependencies; verify/port Core and profile-safe playback; carry custom downloads into the new UI; verify applicable features/desktop capabilities/visual quality; add on-demand upstream check/comparison tooling; complete automated and attended acceptance, then build a signed personal update. Expected next desktop version is alpha.5 if still unused when execution starts.
- Decisions: use upstream's new interface with focused custom adapters; one intentional Downloads flow; preserve alternate copies, debrid checks/cancel, batch selection, history, size badges, health/recovery, tray/quit preferences, and the personal update identity. Keep native-only and Supporter-dependent capabilities accurate. Prevent locked-profile Downloads bypass from exposing settings/destructive/account-sync actions, and prevent external progress crossing profiles.
- Recovery/delivery: keep the installed app and real data undisturbed during development; use isolated fixtures and a disposable Windows environment for installed upgrade tests. Preserve source plus matching app/profile/store backups. No public distribution, binary uploads, automatic source merges, or unattended installation is planned.
- At that planning checkpoint only the target/source comparison and document links were checked. The subsequent execution results and still-open gates are recorded above and in `CUSTOM_STREMIO_UPSTREAM_UPDATES.md`.

## November 19: Download Recovery, Health, and Source Sizes

- Completed the investigation and personal alpha.4 implementation. The installed app is still alpha.2; its launcher shows successful restarts and no recorded backend crash. At inspection, three active transfers were present. The running personal app, provider accounts, and real downloads remain undisturbed; importing the new local update is a separate user action.
- Reproduced: each episode/movie previously reserved one destination regardless of source. Trying a different source for the same episode returned protected-destination HTTP 409, which alpha.2 mislabeled as backend unavailable. This matches the reported sequence, but the exact original request was not retained. Batch selection uses the same API and does not create another backend. Simultaneous transfers share bandwidth; provider reachability alone does not establish source speed/cache availability.
- Implemented: a different source for the same identified movie/episode receives a validated, persistent alternate filename and its own partial file. Exact active duplicates reuse their record; unrelated identity collisions and overwrite/deletion protections remain enforced. Restart/resume and deleting one copy preserve the other copy's bytes.
- Implemented: Downloads → Settings → Connection health reports service/version, scheduler, loaded stores, actual storage write probes, selected player, Core worker response, provider and MPC-HC/local streaming checks, and account-sync state. Explicit connection checks read account/service status without adding torrents or starting playback. Configured, optional, untested, and verified states are distinct. The last rejected download retains only a session-local code/status/time, never its URL or provider credentials.
- Implemented: confirmed service/app restarts, diagnostics access, reset of download concurrency only, and clearing only the saved episode-selection draft. Resets preserve records, files, accounts, providers, and player settings. Close-to-tray remains the default; a persistent close-to-quit choice now saves and pauses work before exit. Reopening tray mode restores the same single instance and owned backend.
- Implemented: independent, non-clipping file-size badges on title-page sources, including long release filenames and an explicit unknown-size state. Files are focused in backend diagnostics/destination handling, desktop preferences/lifecycle/preload, Downloads settings/health, stream presentation, and regression/runtime checks. Store schemas, custom Core, dependencies, and personal signing identity are unchanged.
- Verified: all 56 suites / 416 tests, changed-file ESLint, full frontend lint, translation scan, release preflight, and production packaging pass (three existing bundle-size warnings). Integration checks exercise a real three-episode batch plus an alternate source, exact bytes across restart/resume, duplicate handling, independent deletion, and protected unrelated collisions. Isolated packaged UI checks cover health/Core response, reset cancellation/confirmation, long-name size visibility at an 840-pixel window width, authenticated requests, restricted update IPC, tray/second-instance restore, crash/retry, confirmed owned-service restart, close-to-quit, and app relaunch. External account/provider playback remains a live personal acceptance step.
- Delivery: alpha.4 uses the existing signed local-bundle workflow from clean committed source; no installer is run against the user's installation during this work. Keep the signed metadata and adjacent setup together, import through App → App updates, then use Connection health to inspect the installed version and connections. Active downloads pause for the deliberate update/restart and can be resumed afterward.

## November 14: Installed-App Download Error Reporting

- Investigated the reported "Download backend unavailable" toast. The installed alpha.2 backend is running, owns its private loopback listener, and responds with the expected authentication rejection to an untrusted health request. Launcher logs show successful startup without a recorded backend exit. The earlier failing request itself is not retained, so its exact HTTP error is unconfirmed.
- Found and corrected a misleading catch-all in the stream Download handler: HTTP failures other than the two source-readiness codes were presented as a disconnected backend. The handler now preserves backend rejection details and gives explicit guidance for a filename/destination conflict, deletion in progress, or a lost desktop connection. Error messages remain visible for eight seconds to allow time to read the recovery steps. Existing destination/overwrite protections remain enforced.
- Files: shared download error presentation, stream Download handler, client/presentation regression checks, packaged runtime acceptance, and desktop version metadata. Personal alpha.3 uses the existing signed local-bundle workflow after a clean commit; no changes to store schemas, Core, updater identity, or the user's installed files/media.
- Verified: all 53 suites / 411 tests, changed-file ESLint, production build (three existing size warnings), and the fresh alpha.3 packaged runtime pass. Both alpha.2 and alpha.3 accept authenticated renderer JSON download requests and return their real HTTP 400 rejection details; sandbox, update IPC permissions, backend crash/retry, profile retention, tray, and graceful Quit checks pass. The user confirms the error appears when clicking Download while other backend features work, narrowing the issue to download creation rather than a general service outage. Exact request rejection still needs confirmation from the corrected message during live use.

## October 25: Personal App Updates (Phase 4)

- Scope: user authorized safe app updates, ongoing tracker updates, and tested commit/push, explicitly for personal use only. No public release, GitHub token, commercial certificate, or distribution work is required.
- Planned files: focused updater/verification modules and Windows handoff helper under `desktop/`; a separate update window and narrow preload IPC; personal bundle/key build scripts; updater unit and actual installed A-to-B/recovery checks; release documentation and Windows CI. Frontend/Core and store schemas stay unchanged.
- Design: locally selected signed metadata plus adjacent installer, an Ed25519 public key in the app and private key outside the checkout under `%LOCALAPPDATA%\Custom Stremio Build\update-signing-key.pem`, streamed SHA-256 verification into a private cache, explicit restart after graceful backend shutdown, and retained app/data backups for recovery. No background polling or installation on ordinary Quit.
- Implemented: personal Ed25519-signed local bundles, a separate sandboxed update window, native file selection with narrow IPC, streaming hash/cancel/ready states, downgrade/schema rejection, cached-artifact revalidation, explicit restart confirmation, and a Windows helper with readiness handshake, per-installation mutex, app/profile/store backups, installed-file verification, and restore/relaunch.
- Personal scope: disabled Windows CI artifact uploads and inherited GitHub Pages/release publishing for this fork. CI uses a disposable test signer, never the personal private key. Current bootstrap desktop version is `0.1.0-alpha.2`; it must be installed manually once to add updater support.
- Verified: all 53 suites / 409 tests pass. Focused verification exercises tampering, another signer, downgrades, unsupported schemas, cancellation, cache changes, and interrupted handoffs. The actual installed `0.1.0-alpha.2 -> failed alpha.3/restore -> verified alpha.3` flow passes, including restored registration, graceful backend exit, localStorage/profile sentinel, settings, records/history, playback position, opaque personal state, and media retention. A real active transfer pauses at restart, retains identical partial bytes across restore and upgrade, then resumes using HTTP Range and completes byte-for-byte.
- Verified: native helper survives its Electron parent; packaged Core/WASM/sandbox, distinct update/backend IPC permissions, update window, tray, crash/retry, and graceful Quit pass. The ready-to-restart UI capture was visually reviewed. A Windows helper startup/lifetime failure was caught before installation and fixed with a windowless compiled bridge plus readiness handshake. No personal profile/media is used by tests; synthetic installations clean up their registration/shortcuts.
- Build/run: `pnpm desktop:update` requires a clean commit, builds setup and signed `.stremio-update.json`, and publishes nothing. The native bridge uses the existing Windows .NET Framework compiler only at build time; no SDK/Node is needed to run the installed app. Installed executable, ASAR, and unpacked bridge digests are signed and checked after setup. Manual first install of alpha.2 adds the updater; subsequent versions use App > App updates. Backups stay local until deliberately removed, and no automatic downgrade occurs after a new version starts writing data. Remote CI results remain unverified.
- Final quality checks: full 53-suite / 409-test regression pass, frontend/native ESLint, frozen offline install, Windows workflow YAML parsing, actual personal-key bootstrap installer/packaged-file audit, per-user shortcut/registration, no external Node/npm, running-app refusal, reinstall/uninstall retention, and packaged runtime acceptance pass. Release preflight also checks the update contract against the actual store schema constants. The private key was verified against the pinned public key and moved outside disposable build storage; no private key is tracked or packaged.

## October 25: Windows Installer (Phase 3)

- Status: Local Phase 3 implementation and acceptance complete. User authorized the per-user installer, branding, install/reinstall/uninstall validation, tracker updates, and tested commit/push. Automatic update delivery remains Phase 4.
- Implemented: pinned NSIS installer, distinct checked-in SVG/PNG/multi-resolution ICO branding, executable product/version metadata, current-user shortcuts, InstallLocation registration, and retention of all user data on uninstall. The normal setup does not auto-launch the app or request elevation.
- Safety: custom installer/uninstaller checks ask for explicit application Quit instead of using the builder's process-termination path. A running-app refusal returns exit code 1618. The user's existing launcher was quit through Ctrl+Q and logged `quit-saved` before isolated installer checks.
- Verified: actual silent install into an isolated folder (including spaces), current-user registration and both shortcuts, branded PE/icon resources, actual installed executable launching Core and its private backend without Node/npm on PATH, live-app install/uninstall refusal, graceful Quit, reinstall, uninstall retention, and reinstall after uninstall all pass. All profile/store bytes and synthetic media were preserved across installer operations. The test cleans up its own installation/shortcuts and retains its synthetic report/data under `.core-build/installer-qa/`. An actual installed-app Downloads capture was visually inspected.
- Verified: all 52 suites / 402 tests, frontend and new/changed native-code ESLint, frozen offline lockfile install, and packaged Core/WASM/sandbox/tray/crash-retry/quit acceptance pass. The installer payload is audited for GPL/Core attribution/provenance and exclusion of development TLS keys, profiles, stores, logs, backups, and source maps. Setup matches its generated SHA-256/component manifest; automatic updates remain disabled.
- Output: `dist/windows-installer/Custom-Stremio-0.1.0-alpha.1-windows-x64-setup.exe`, checksum, blockmap, and `release-manifest.json`. The Windows CI job builds/tests the installer and retains those artifacts for seven days; it does not publish a GitHub release. Build/run/verification instructions are updated in `desktop/README.md`. The existing unpacked-build command remains available in its separate output directory.
- Release limits: local alpha is unsigned; no publisher certificate or update feed was configured. These tests use isolated profiles on the current Windows machine, not a freshly provisioned VM. Fresh-machine/default-location verification, signing/release access, live installed-account playback/sync, upstream source/security review, and A-to-B update acceptance remain distribution gates. Remote CI results are not yet verified.

## October 25: Windows Launcher (Phase 2)

- Implemented: sandboxed Electron host, private managed backend IPC and per-launch authentication, OS-owned exclusive data-root lock, local readiness and recovery, graceful Quit, close-to-tray, restricted packaged asset protocol, and an unpacked Windows x64 build.
- Verified: all 52 suites / 402 tests pass. New lifecycle checks exercise exclusive ownership, unauthorized/wrong-origin requests, restart/crash recovery, unsupported-store preservation, Quit during startup, bounded owned-child termination, real partial-transfer pause/resume with byte-for-byte completion, and readiness while a synthetic provider is offline. Health now returns HTTP 503 until local recovery completes.
- Verified: the actual packaged ASAR runs in an isolated Electron test host with external network requests blocked. Core worker/WASM initialization, Downloads loading, sandbox/context isolation, private renderer authentication, stable localStorage, close-to-tray, second-instance restoration, crash/retry, and graceful Quit with no owned child left running pass. Runtime captures were visually inspected. The native UI automation helper timed out awaiting app approval; these checks use Electron's own runtime and capture APIs.
- Build/quality checks: frozen offline lockfile install, frontend lint, ESLint for all new/changed launcher/backend/test code, production web build, unpacked Windows x64 build, and packaged runtime acceptance pass. Builds retain the three existing bundle-size warnings. The Windows CI job now performs lifecycle tests, builds the launcher, runs runtime acceptance, and retains a seven-day unpacked artifact; remote CI status is not yet verified.
- Existing terminal backend on port 5577 was detected and left running; isolated test adapters exclude that unrelated legacy listener. The release launcher displays an actionable conflict rather than sharing or terminating it.

- User authorized implementation, testing, tracker updates, and commit/push after verification. Installer and update delivery remain later phases.
- Status: Phase 2 complete. Output: `dist/windows-launcher/win-unpacked/custom-stremio.exe` (keep the whole folder). Run/build/recovery instructions are in `desktop/README.md`. No installer, signing/PE branding, binary release publication, or automatic updates are included. The optional Stremio streaming service and MPC-HC remain external dependencies; Help checks streaming-service reachability.
- Desktop-specific integration: secure stable asset origin with safe path resolution/CSP, no Node integration or raw IPC/credential exposure in the renderer, no web service worker, and no browser Cast sender SDK. Browser development behavior remains available separately.
- Dependency baseline verified against the official npm registry: Electron `45.0.0` and stable electron-builder `26.18.0` (the v27 prerelease is excluded). Tests used isolated synthetic data rather than the user's credentials, account, or media.

## October 24 Follow-up: Test Baseline and Playback Synchronization

- Completed: `@babel/parser` is declared directly at the already-locked `7.29.3` version; the translation scan command uses the project's pinned Jest rather than downloading a separate runner. Frozen offline install succeeded; all 40 suites / 311 tests pass, including translation scanning.
- Implemented: a narrow `ExternalPlaybackProgressChanged` Core context action using the pinned 0.58.0 source. The isolated build passes 208 Rust unit tests and 18 doc tests, including progress, rewind, completion, episode/season boundaries, stale observations, episode-counter isolation, storage, and a mocked account datastore write. The reproducible source overlay lives in `core-patches/`; `scripts/build-custom-core.ps1` creates the vendored package for normal frontend/Windows builds.
- Implemented: the app-wide sync service observes explicit opt-in, account identity, native Player activity, exact local playback identity, retryable dispatches, and an account-scoped progress ledger. It resolves canonical episode metadata through installed metadata addons, with compact saved snapshots for offline fallback. Account API failures retry through Core's normal library sync with backoff. Signed-in Home now uses native Continue Watching; the local presentation fallback remains for signed-out use.
- Verified: the installed custom WASM initializes and persists synthetic progress, updates native Continue Watching, advances across a season boundary, and clears resume on the final episode. These checks use synthetic storage/network responses and do not modify the user's account or media. Live account/MPC-HC verification is still outstanding.
- Final frontend verification: all 41 suites / 322 tests pass, including translation scanning and sync validation/retry cases; lint, frozen offline install, and the production build pass. The build reports the existing bundle-size warnings and outdated Browserslist data.

## Milestone 10E: Supported Account Playback Synchronization

- Replaces the Downloads-only movie watched hook with an app-wide service while the app is open. Partial progress and backward seeks flow through Core's normal library persistence path without loading hidden Player/MetaDetails models.
- At verified 90% completion, movies become watched; series update only the matching episode's watched bit and select the immediate released next episode from the full canonical metadata list. Upcoming/unknown-release episodes and normal-to-special jumps are not selected. No player is launched automatically.
- Preserves library membership and notification settings; new items enter temporary watch history like native playback. Observed positions do not fabricate elapsed watch time, and older observations cannot replace newer Core playback state.
- The custom Core archive is included as a vendored dependency artifact with its upstream MIT license and provenance. Ordinary frontend builds do not require Rust or Docker; rebuild instructions are in `core-patches/README.md`.

## October 24: Visual UX Refinement Before Packaging

- Completed at the user's request: visually audited and refined Downloads, title/episode details, History, settings, stream/provider controls, and batch selection before Windows packaging.
- Findings: settings expanded above the library; repeated headings/counters; oversized artwork; redundant completed progress bars; maintenance actions/raw paths competing with Play; unreliable history poster sizing/fallbacks; stream rows squeezing filenames into tiny fragments.
- Added a separate Settings view, consistent neutral surfaces and purple primary actions, concise file summaries, collapsed technical info/actions, reliable poster sizing/fallbacks, and readable stream cards. Shared visual primitives are in `src/customStremio/components/custom-ui.less`. Changes are confined to the Downloads route, shared download components/presentation, the history loading state, stream presentation, and detail background styling.
- Removed repeated detail artwork/episode headings and sub-second resume summaries; actual download progress remains visible during transfers. Native checked controls now clearly show saved playback options. MPC-HC setup instructions and History date filters expand on demand. Date controls remain available when the selected range returns no history.
- Verification: all 45 suites / 341 tests pass; lint, diff checks, and the production build pass (three existing bundle-size warnings). Actual browser checks covered the saved library/episode, settings, history, source list, batch selection, and expanding file actions/deletion confirmation followed by Keep. Regression rendering also confirms empty date ranges retain their Clear dates control. Synthetic real-component fixtures covered batch review, long labels, transfer/paused/failed states, and 800px/420px layouts without provider/account/media mutations. Screenshots are in ignored `.core-build/ui-review/`.
- Backend health is good; the frontend and backend remain running for review. Windows packaging is the next implementation step, including upstream source maintenance and packaged-app update delivery.

### File Actions Follow-up

- The user caught an expanded More actions layout that the first visual review missed: an oversized disclosure bar moved Play and exposed a cluttered maintenance row.
- Replaced it with a compact ellipsis button and an anchored menu outside the app's clipping containers. Opening it preserves the card and Play button's position and size; the menu fits the window and closes on outside click, Escape, focus leaving, or viewport changes. Native menu buttons support arrow navigation; Escape returns focus to the trigger.
- File removal explains that local data stays on disk. Delete still opens the existing explicit confirmation; Keep restores focus to the actions button. No download or media data was removed during verification.
- Verified in the live saved-episode view: opening/closing, identical card/Play bounds, keyboard navigation, outside dismissal, and Delete followed by Keep. Interactive synthetic fixtures confirmed visible menus at 800px and 420px with the app's overflow rules. Screenshots: `.core-build/ui-review/file-actions.png` and `file-actions-responsive.png`.
- Verification: all 45 suites / 341 tests, lint, and production build pass; the build retains its three existing bundle-size warnings. Frontend/backend remain running; the temporary fixture server was stopped.

### Downloads Sort and Media Title Polish

- Replaced the native Downloads/History sort dropdown and media source/preferred-addon selectors with one styled, labelled select menu. Selected options have a checkmark; menus stay within the window, avoid clipping, and support arrows, Home/End, typeahead, Escape, and outside dismissal.
- Media source panels now have a clear Sources heading, readable episode context, and separate filter labels. Availability checks use search icons, consistent native buttons/disabled states, separate provider rows, and concise nonzero result badges. Temporary provider-account actions remain explained before running a check; availability/download behavior is unchanged.
- Scoped the title-page layout to smaller artwork, a clean background, actions directly after the synopsis, and local downloads below those actions. Removed the duplicated background logo and bottom-anchored action row. Existing title, library, watched, rating, trailer, and playback controls remain available.
- Live verification covered sorting (including resulting title order), addon filtering, restoring original selections, selected-option focus, Escape, outside dismissal, and menus opening above their trigger near the bottom of a 420px window. Reviewed the actual signed-in app at desktop, 800px, and 420px widths. No provider checks, playback launches, downloads, or deletion were triggered during this review.
- Verification: all 45 suites / 341 tests and lint pass; production build passes with the three existing bundle-size warnings. Screenshots are in ignored `.core-build/ui-review/`: `downloads-sort.png`, `media-title.png`, `media-responsive.png`, and `downloads-responsive.png`. Frontend/backend remain running; temporary visual-review hosting is stopped after verification.

### Cancelable Debrid Availability Checks

- Added a compact Cancel button beside active AllDebrid and Real-Debrid checks. Cancel stops remaining sources and unstarted Real-Debrid resolver probes; the current request finishes its temporary-entry cleanup before the controls become available again. Completed observations and cleanup warnings remain visible.
- Cancellation shows a clear finishing/canceled status. Navigating to another title or episode stops queued checks and ignores late UI updates. During automatic batch selection, cancel switches the current episode to manual selection and preserves existing assignments, preventing automatic checks or source selection from restarting.
- Kept Cancel reachable when filters return no sources, and allowed result badges to wrap cleanly beside the new controls in narrow panels.
- Verification: all 46 suites / 350 tests pass, including canceled batches, cancellation during cache/resolver requests, skipped probes, retained partial results/cleanup warnings, and normal completion. Lint and the production build pass (three existing bundle-size warnings).
- Browser verification used the actual Sources component with isolated mock requests: independent provider cancellation, retry, resolver-stage cancellation, keyboard operation, automatic-batch pause, navigation/stale-result protection, and desktop/420px layouts. No live provider-account checks or media actions were triggered. Screenshots are in ignored `.core-build/ui-review/`. Frontend/backend remain available for testing; temporary review hosting was stopped afterward.

## October 25: Source Search, Sorting, and Availability Filters

- Added a full-width source search field, styled Sort sources and Availability menus, visible-result counts, and Reset filters. Search matches multiple words across source names, filenames, descriptions, addon names, and hashes; clearing it restores focus to the field, and Escape clears the query.
- Sorting supports Recommended (the existing preferred-addon/readiness order), highest resolution, largest/smallest files, and natural name order. Sizes use numeric hints or parsed addon text; unknown sizes stay last in either direction. Availability filters show cached/ready, unchecked, not-cached, or unavailable sources using existing observations, without contacting a provider.
- Explicit debrid checks target only matching visible rows. Availability history still loads the full addon source pool, so filtering cannot prevent observations from loading. Active Cancel buttons remain reachable even if search removes all matching rows. Search/availability reset when switching titles or episodes; stable row keys keep controls attached to their source during sorting.
- Automatic batch selection retains its existing source pool and ranking independently of the new browsing controls. Empty search/filter results show a recovery message rather than indefinite loading placeholders.
- Verification: all 47 suites / 362 tests, lint, production build, and diff checks pass (three existing bundle-size warnings). Live checks covered multiword search (286 to 17 sources), combined availability filtering (7 matching sources), numeric size ordering, Escape, clear/reset, and no-results recovery. Isolated mock-provider checks confirmed one matching request per provider, reachable Cancel controls after changing search, unchanged batch selection, and episode reset; no live provider checks or media actions were triggered.
- Reviewed the live app at desktop, 800px, and 420px widths, including keyboard selection and visible dropdown menus in the narrow window. Screenshots: `.core-build/ui-review/source-controls-desktop.png`, `source-controls-responsive.png`, and `source-sort-responsive.png`. Frontend/backend remain running; temporary review hosting was stopped after verification.

## Remaining Tracked Work

- The user accepted the live playback/sync flow after testing. Preserve the movie/episode, rewind, account, offline, and native-player scenarios in the desktop release checklist; the user did not supply an individual result for every checklist item.
- Finish Milestone 11 installed-app acceptance: live account/addon playback, movie/episode MPC-HC and second-client sync, close/tray/Quit, and real download interruption/resume. Launcher, per-user installer, persistence/recovery, and signed local updates are implemented and tested with isolated fixtures. Address findings from ordinary use before closing the milestone.
- Upstream source maintenance is implemented: fixed v6.2.0 candidate, baseline metadata and on-demand `upstream:check` / `upstream:plan` / `upstream:verify`. Complete the candidate's attended/installed acceptance, then use this workflow for later releases. Core changes still require deliberate overlay review/rebuild. Personal delivery uses signed local bundles; source is not adopted automatically.
- Close out the download-manager and global-downloads milestones with the packaging acceptance pass, including backend restart/recovery, persisted queue/history, download/play/delete actions, and disabled/offline states.

## October 24 Live Acceptance Session

- Final outcome: the user reported "ok i tested, things work" after the playback UI/crash fixes. Accepted the live flow for proceeding to Windows packaging. This is user-reported acceptance; no separate per-scenario or second-client timestamp evidence was supplied.
- Started the backend at `http://127.0.0.1:5577` with the existing persisted settings/downloads, and the frontend at `https://localhost:8080` (bound to loopback). Opened Downloads in Chrome; the page renders the five saved titles and the configured MPC-HC player is Ready.
- Confirmed in the UI: progress tracking, localhost-only confirmation, and account sync are already enabled; the new app-wide service displays an active playback-sync timestamp. This establishes startup and UI integration, not second-client acceptance.
- In progress, user-operated: launch a completed file from this app, pause below 90%, confirm Home and the same account on another Stremio client; then seek backward and repeat. Next verify episode completion, season boundaries/series end, and the disabled/offline/account/native-player cases from `CUSTOM_STREMIO_EXTERNAL_PLAYBACK.md`.
- Windows packaging remains after this live pass. Upstream source-update integration and packaged-app update delivery are now explicit packaging considerations.

## October 24 Playback UI and Live-Test Recovery

- Fixed the reported `Cannot read properties of null (reading 'season')` crash in `DownloadMediaGroup`: a series without a completed episode no longer attempts to read resume metadata. Actual component rendering reproduced the failure for queued, downloading, paused, failed, and canceled series before the fix; all five states now pass regression checks.
- Replaced the gold/brown poster overlays with unobscured artwork, smaller neutral play controls, and a compact playback summary below the title. A thin purple progress bar and remaining time replace the crowded percent/elapsed box. Episode context remains visible; progress is exposed accessibly to assistive technology. The detailed file view uses the same quieter progress styling.
- Missing-file/folder actions now explain how to recover instead of showing a long raw Windows path on a title card. Errors use a contained, muted inline treatment. Files are never recreated, relocated, or removed automatically.
- The prior backend process had stopped between testing turns; restarted the app and backend with hidden background processes and separate logs under ignored `.core-build/live-check/`. Backend health is good. The current saved library contains one completed VisionQuest episode, and its file exists; the live Downloads page renders it without a runtime overlay.
- Verification: all 42 frontend suites / 329 tests pass, including the crash reproduction and missing-file guidance; lint and the production build pass (existing bundle-size warnings only). Inspected the live episode page and an isolated component preview covering movie/episode progress, near-end progress, and missing-file errors. Live MPC-HC/account/second-client acceptance remains pending; the app is left at VisionQuest S1E1's Play control.

## Milestone 11 Plan: Windows Packaging

1. Desktop launcher: serve the built frontend, start/manage the bundled backend, wait for health before showing the app, and support one application instance. Handle an already-running compatible backend or occupied port without spawning a duplicate or killing an unrelated process. Decide close/minimize/quit behavior and preserve download recovery.
2. Persistence and runtime: retain existing settings, account/browser data, queue/history, progress, provider credentials, player selection, and downloaded media across launches and app upgrades. Include the runtime dependencies needed on a PC without developer tools; MPC-HC remains an explicitly configured external player.
3. Installer and release verification: produce a Windows installer and validate install, relaunch, playback/sync, interrupted download recovery, update, and uninstall/data-retention behavior on a clean profile.
4. Updates: define both the fork's upstream source-update workflow and packaged-app update delivery/versioning. The `upstream` Git remote already points to `https://github.com/Stremio/stremio-web.git`; upstream Core changes also require review of the custom action overlay and a rebuilt/tested vendored archive.

## Milestone 10D Findings: Local Home Resume Integration and Core Boundary

Historical findings below describe the upstream boundary before 10E. The supported custom Core extension now resolves that boundary; signed-in Home uses native account state.

- When the existing explicit MPC-HC watched-sync option is enabled, verified partial local playback is merged into the existing Home Continue Watching presentation without mutating Stremio core or account state.
- Local entries require a completed matching download, exact download/meta/type/video identity, a positive finite position, and a valid duration. Backend-offline and disabled states fail closed.
- A matching native Continue Watching item is replaced in presentation rather than duplicated. Near-end series observations advance only to the next completed local episode for presentation; this is intentionally not claimed as canonical Stremio next-episode state.
- Local Home items use a dedicated presentation path and route to Downloads. They do not dispatch native rewind, watched, removal, Player, or MetaDetails actions.
- Background `Player`/`MetaDetails` loading was rejected: both are singleton models, and hidden loading can clobber active state, fetch addons, emit analytics/Trakt effects, race async state, and apply destructive near-end unload semantics.
- The pinned core exposes no context action for arbitrary playback position/duration. True synchronization now has a proven minimal dependency: a narrow supported context action that persists verified external progress through core's normal library update path.
- Existing movie watched synchronization now awaits both bridge dispatches before committing its deduplication ledger; rejected actions remain retryable.

## Milestone 8C.3 Findings: Archive-wide History Pagination and Date Ranges

- `GET /downloads/history` retains its legacy response fields and adds snapshot-stable opaque cursor pagination, `filteredTotal`, `hasMore`, and `nextCursor`.
- Inclusive `from` and `to` ISO date-time filters are validated and bound to the cursor. Invalid ranges, mismatched/stale cursors, and malformed dates return a structured `400` response.
- Pagination remains stable when new events are appended during traversal, avoiding duplicates, skips, and changing snapshot totals.
- The frontend traverses the archive for full search/sort coverage, retains efficient first-page polling after the initial load, and exposes date-range controls in Download History.

## Milestone 10C.3 Findings: Downloads Poster Resume Presentation

- Partially watched Downloads posters now show a gold Continue Watching panel that is visually distinct from purple download state.
- The panel includes watched percentage, episode identity, elapsed time, remaining time, and a playback-only progress bar; selection mode suppresses it.

## Milestone 10C.2 Implementation: Movie Watched Synchronization

- Movie synchronization is opt-in and requires MPC-HC progress tracking, a valid duration, a verified progress observation at or above 90%, and a completed matching download record.
- New downloads persist a bounded native Stremio metadata snapshot already available on the title page. Legacy records deterministically construct the same required `MetaItemPreview` fields from their saved Stremio id, type, title, artwork, and descriptive metadata; Downloads never creates a second `MetaDetails` model.
- Eligible movies use Stremio's existing `AddToLibrary` and `MetaItemMarkAsWatched` context actions. A small local ledger prevents polling, reloads, or repeated Downloads renders from dispatching the same movie again.
- The setting is stored in the local backend settings document, defaults off, and is automatically disabled when MPC-HC progress tracking is disabled.
- This pass is movie-only. Episode/season synchronization remains deferred because Stremio uses video-specific watched actions for series.
- Automated validation passes: focused metadata/settings/synchronization tests, backend integration tests, frontend ESLint, diff checks, and the production build. Live verification confirmed eligible movies are added to the Stremio library and marked watched.
- Filesystem discovery for media that exists without a current record, plus metadata/artwork backfill for legacy persisted records.
- Availability-history management UI, including an explicit clear-history action; current cached history remains intentionally retained by default.
- Explicit send-to-debrid behavior remains separate from cache checking and ordinary Stremio-link downloads.
- Windows application packaging after the local backend, download lifecycle, and playback integration are stable.

The milestone findings below are chronological implementation records. Older sections may describe a feature as deferred or unavailable at that historical point even when a later milestone subsequently implemented it; the **Current Status**, **Next Recommended Step**, and **Remaining Tracked Work** sections above are authoritative for present planning.

## Milestone 10C.1 Findings: Local Playback Progress and Continue UI

- Downloads now polls the sanitized local playback-progress endpoint in the background without clearing existing results if the backend or MPC-HC is temporarily unavailable.
- A completed movie or episode with verified incomplete MPC-HC progress shows a separate playback bar, percentage, and elapsed/duration time. The existing download-progress bar remains strictly download-related.
- Individual file actions change from **Play** to **Continue** when local progress exists. Movie tiles/details select the most recently played incomplete completed copy; episodes retain their own progress and action.
- This is presentation only: it does not declare content watched, write to Stremio core/account state, force a start position, or change MPC-HC native resume behavior. Records not launched through the local backend remain intentionally untracked.

## Milestone 10B Findings: MPC-HC Telemetry and Persistent Playback Progress

- **Downloads -> Download options** now contains an opt-in MPC-HC progress section with setup guidance, configurable Web Interface port, explicit localhost-only confirmation, connection testing, and saved enable/disable state.
- Backend settings schema version 5 persists progress tracking independently while safely migrating versions 1-4 without losing download concurrency, player path, AllDebrid credentials, or Real-Debrid credentials.
- The status client connects only to `127.0.0.1`, reads MPC-HC's non-mutating `/variables.html` page, applies strict timeouts and response-size limits, and validates numeric state, position, and duration values.
- Each tracked `POST /play` launch receives a backend-created playback session. Progress is accepted only after MPC-HC reports the exact normalized Windows path belonging to that stored completed download; similar filenames, relative paths, and a different open file are rejected.
- A new versioned `%LOCALAPPDATA%\Custom Stremio\playback-progress.json` store atomically retains the newest verified position per movie or episode. It is independent from active download records and permanent download history, so media/record deletion does not silently erase playback history.
- The public progress endpoint omits full local paths and returns only safe media identity, basename, position, duration, state, timestamps, and player ownership metadata.
- Telemetry remains optional and fail-open: disabled, offline, malformed, or interrupted MPC-HC telemetry never prevents local playback. Disconnect/close is recorded as unreachable rather than watched or completed.
- MPC-HC remains the resume authority. The launcher still passes only the file path and does not add `/start` or `/startpos`.
- Focused tests cover settings migration and validation, client request confinement, malformed/oversized responses, Windows path matching, atomic persistence, different-file rejection, stopped sessions, offline recovery state, and frontend client requests. All 291 Jest tests pass across 36 suites, full frontend ESLint passes, the production build completes with only the repository's existing bundle-size warnings, and a temporary-port backend smoke test confirmed default settings plus the sanitized progress endpoint. Watched-state synchronization and Continue Watching presentation remain deferred until live telemetry is confirmed.

## Milestone 10A Findings: MPC-HC Resume and Playback-Progress Contract

- MPC-HC already owns reliable resume for an exact local file when **Options -> Player -> History -> Remember File position** is enabled. The current launcher passes only the media path, so it does not override that native behavior.
- The installed MPC-HC `2.7.0` source behavior was reviewed: meaningful position changes are saved periodically, state is forced to storage on close, and near-end playback clears the saved resume point.
- MPC-HC's optional Web Interface can report current state, position, duration, and file path. It is the safest available bridge for observing external playback without injecting control or replacing MPC-HC's resume system.
- The Web Interface is not safe to enable blindly. Milestone 10B must be opt-in, use `127.0.0.1`, require MPC-HC's **Allow access from localhost only** option, and provide an explicit connection test.
- Stremio's internal player already sends time/duration updates to core and reads `timeOffset`; movie, episode, and season watched actions also already exist. The missing piece is translating verified external-player progress into that existing model.
- Launching a local file must no longer be treated as proof of watching. A future watched update requires a valid duration and a verified near-end observation; disconnect/close alone is inconclusive.
- A separate versioned local progress store will retain content identity, exact download/file identity, position, duration, state, and observation timestamps. It remains independent from active download records and permanent download history.
- The detailed ownership, safety, persistence, and next-pass contract is recorded in `docs/CUSTOM_STREMIO_PLAYBACK_PROGRESS.md`. No playback behavior changed in this findings-only pass.

## Milestone 6O.2 Findings: Automatic Ranked Source Verification

- Starting a show batch now automatically evaluates each episode's visible candidates in the recorded order: **4K Dolby Vision / HDR10 / HDR**, **4K**, **1080p**, **720p**, then lower resolutions, with larger files first inside a quality tier.
- The workflow waits for current backend connection settings and both providers' retained availability histories before acting. An already safe highest-ranked source is selected immediately; otherwise only the best remaining unknown source is checked through its identified AllDebrid or Real-Debrid provider.
- A negative or unresolved check advances to the next ranked candidate. Verification attempts are stored in the title-scoped batch session so reloads and internal episode resolution do not repeatedly check the same unresolved source.
- Live status identifies the episode, candidate number, provider, and source currently being checked. If the highest remaining candidate cannot be verified safely, automation pauses and leaves the existing per-row verification and manual source controls available.
- Automatic work now uses a title-level, full-window workspace while the existing MetaDetails model resolves each episode internally. The browser URL does not change and source pages remain hidden during automation, eliminating the visible page jumps and per-episode progress-panel flicker.
- The same persistent workspace moves from progress into a full review view grouped by season, with episode/source facts, compact **Change** actions, a scrollable review body, and a stable queue footer. The ordinary source list is exposed only when automation needs a manual choice or the user elects to change an assignment.
- Source file size prefers the addon's numeric `behaviorHints.videoSize` and now falls back to parsing standard B/KB/MB/GB/TB values from the addon's stream name, title, description, or filename. Recommendations and final review present quality and size as explicit badges and show the selected filename separately.
- Automatic selection ends in the dedicated workspace review screen. Nothing is submitted to the persistent FIFO download queue until the user confirms, and provider checks retain their existing cleanup and no-silent-peer-download safety behavior.
- Choosing **Change** from final review marks that episode as a manual override, preventing automation from immediately reselecting the same source while the user compares alternatives.
- Focused helper coverage verifies ordered automatic candidates, known-negative exclusion, attempted-source fallback, assignment state, session persistence, quality labels, and addon-text size recovery. Live browser smoke testing confirmed that internal episode resolution keeps the title URL stable, the progress workspace remains mounted without runtime errors, the safe no-provider case pauses clearly, and **Review sources** exposes the manual picker without submitting a download. All 274 Jest tests pass across 33 suites, full frontend ESLint and `git diff --check` pass, and the production build completes with only the repository's existing bundle-size warnings.

## Milestone 6O.1 Findings: Guided Multi-Episode Batch Downloads

- Show episode lists now provide a batch-selection mode with per-episode selection, current-season select/clear, cross-season retention, and provider policy choices for either connected provider, AllDebrid only, or Real-Debrid only.
- Source resolution is deliberately guided through each selected episode's existing Stremio stream page. This preserves addon results and availability checks without introducing a second hidden resolver or guessing a source that the user cannot inspect.
- Only sources verified as cached, ready, or previously cached can be assigned. Unknown, uncached, and unavailable rows remain ineligible until the relevant provider check supplies safe evidence.
- Recommendations follow the recorded priority: **4K Dolby Vision / HDR10 / HDR**, then **4K**, **1080p**, **720p**, then lower resolutions. File size is used only inside the same quality tier, with the larger file preferred.
- Previously cached is an eligibility signal, not a quality boost. A higher-quality unchecked source must be verified before the UI recommends a lower-quality cached fallback; a source definitively verified **Not cached** remains excluded for download safety. During batch review, **Verify first** now runs the matching visible-provider availability check instead of behaving like a disabled selection button.
- Every episode exposes the recommendation and individual **Use for batch** action. The final review lists episode, provider, addon, source, and size, and supports returning to any episode to change its assignment.
- Confirmed episodes are submitted sequentially through the existing `POST /downloads` path and persistent FIFO scheduler. Partial queue failures remain visible for retry; successful submission does not create a separate batch queue.
- The in-progress review survives episode navigation and page reloads through title-scoped session storage. Canceling clears the temporary selection without changing downloads already submitted.
- The episode-selection sidebar now uses the same persistent desktop resize handle as the source sidebar, while mobile keeps the full-width non-resizable layout. Batch toolbar text explicitly inherits the high-contrast foreground color instead of falling back to unreadable black.
- Automated coverage verifies quality/size ranking, provider filtering, blocked-source exclusion, ordered assignment/review state, and scoped session persistence. Live browser smoke testing confirmed episode selection, provider choices, guided navigation, and the no-verified-source state without submitting a download. All 271 Jest tests pass across 33 suites, focused frontend ESLint, the translation scan, and `git diff --check` pass, and the production build completes with only the repository's existing bundle-size warnings.

## Milestone 6N.3 Findings: Download Library Search and Sorting

- Downloads and History now share one responsive library toolbar with title/episode search, a clear action, visible/total result feedback, and tab-appropriate sorting.
- Downloads search matches title names, episode names, and season/episode identifiers such as `S02E05`. Sort choices cover recent or oldest activity, title A-Z/Z-A, largest on-device footprint, and most episodes/files.
- On-device size is computed from current final or partial artifacts and deduplicated by recorded file identity/path, so shared-file records do not inflate title size. The operational active-transfer panel and persistent FIFO queue order are never reordered by library sorting.
- History search combines with the existing outcome filters and supports the same title, episode, and season/episode terms. History-specific sorting covers latest/earliest activity, title A-Z/Z-A, most episodes, and most download attempts without pretending deleted history represents current disk usage.
- Downloads and History keep separate queries while the route remains open. Each tab's sort preference persists locally across reloads, while search intentionally starts clean after a full reload.
- Selection locks the Downloads search/sort toolbar. With an active query, **Select all results** is explicitly scoped to the visible matched titles so hidden records are not selected for destructive work.
- Scaling limitation: History search/sort currently operate over the newest 1,000 loaded lifecycle events. Full permanent-archive search requires a later paginated or backend-aggregated history pass and remains listed under Remaining Tracked Work.
- Validation: live browser checks covered filtering, clearing, sorting, combined History outcome/search filtering, tab switching, and result feedback. All 266 Jest tests pass across 32 suites, full frontend ESLint and `git diff --check` pass, and the production build completes with only the repository's existing bundle-size warnings.

## Milestone 6N.2 Findings: Permanent Download History UI

- The Downloads route now has separate **Downloads** and **History** views. Active file management remains in Downloads; permanent lifecycle evidence is presented in a read-only History browser with no file, record, or history deletion controls.
- History events are projected into poster-based movie and show cards. Outcome filters expose completed, needs-attention, and deleted titles only when those categories exist, while every card shows its latest activity date and current outcome.
- History card titles and the focused History detail hero link back to the normal Stremio title page when the permanent event contains a valid media type and metadata ID. Legacy entries without that reference remain readable without showing a broken action.
- Movie details show each source attempt directly. Show details group attempts into seasons and episodes, preserving retries and alternate-source attempts without flattening unrelated episodes into one long list.
- Each attempt displays the sanitized source/provider label, size, attempt number, latest date, whether its active record still exists, and a chronological lifecycle timeline. Only successful media-deletion events display reclaimed disk space.
- Initial loading, empty history, truncated-result, damaged-entry, offline, stale-data, and background-refresh states are handled without clearing already loaded history or disrupting the active Downloads view.
- Projection is deliberately separate from provider availability history and future watch/progress history. It consumes only the read-only `GET /downloads/history` API and cross-references current records in memory to mark items that still exist in Downloads.
- Focused projection tests cover retries, deletion precedence, series grouping, outcome filters, and malformed-event isolation. The live browser check covered tab switching, filtering, poster details, corrected deletion-space display, responsive overflow, and console errors.
- Validation: all 263 Jest tests pass across 32 suites, full frontend ESLint and `git diff --check` pass, and the production build completes with only the repository's existing bundle-size warnings.

## Milestone 6N.1 Findings: Permanent Download History Foundation

- Download lifecycle history now lives in a separate append-only newline-delimited store at `%LOCALAPPDATA%\Custom Stremio\download-history.ndjson`. Removing active records or deleting local media never removes earlier history events.
- Events cover creation, transfer start, pause, resume, retry, completion, failure, cancellation, interrupted-backend recovery, record removal, and local-media deletion. Destructive routes must first persist a `record_removal_requested` or `media_deletion_requested` event and refuse deletion if that durable write fails.
- Each event stores an immutable privacy-safe snapshot containing title/episode identity, sanitized artwork, addon/provider/source display labels, basename-only file identity, byte totals, timestamps, attempt count, status, and error code.
- The allowlist deliberately excludes source/download/stream URLs, full local paths, behavior hints, API credentials, tokens, response validators, free-form backend errors, and other unnecessary expiring or sensitive values. Artwork query strings, fragments, and embedded credentials are stripped.
- The NDJSON reader isolates malformed, unsupported, or crash-truncated lines instead of losing valid history around them. Future events start on a fresh line, and the read API reports the number of ignored entries for later repair visibility.
- Existing active records receive one idempotent `record_backfilled` event on the first upgraded startup. New records use the same durable record-seen key, preventing duplicate backfill on later restarts.
- `GET /downloads/history` is read-only, returns newest events first, accepts an optional bounded `limit`, and is exposed through `listDownloadHistory()` for the future frontend pass. There is intentionally no clear/delete-history API.
- The 6N.1 pass establishes persistence and lifecycle evidence only; the poster-based browsing and filtering experience remains scoped to Milestone 6N.2.
- Validation: all 258 Jest tests pass across 31 suites, full frontend and focused backend ESLint pass, backend syntax checks and `git diff --check` pass, and the production build completes with only the repository's existing bundle-size warnings.

## Milestone 6M Findings: Bulk Selection and Safe Batch Deletion

- The Downloads library now has an explicit selection mode with per-title selection, **Select all**, selected-count feedback, and one destructive confirmation before any files are removed.
- Movie details support selecting individual downloaded sources or all versions. Series details group source records by episode and support individual episodes, the current season, or all downloaded episodes across seasons.
- Queued and downloading records are excluded from destructive selection. Paused, completed, failed, and canceled records remain eligible so completed media and retained partial data can be intentionally cleaned up.
- Batch work is deliberately sequential and reuses the existing per-record deletion safety boundary. The frontend does not introduce a broad filesystem or backend batch-delete primitive.
- Shared-file duplicate records are resolved only when every referenced record is part of the same confirmed selection. Duplicate metadata is removed first, allowing the final verified owner to delete the artifact; any unselected owner blocks that shortcut.
- The UI shows completed/total deletion progress. Successful records disappear as they finish, while partial failures stay visible and selected with the backend safety reason so they can be reviewed or retried.
- The global library, movie-source, episode, and season controls share the same eligibility and selection helpers, with focused coverage for grouping, sequential execution, duplicate resolution, paused-record cancellation, and unsafe shared-reference refusal.
- Validation: all 249 Jest tests pass across 30 suites, full frontend ESLint passes, the translation-string scan passes, `git diff --check` passes, and the production build completes with only the repository's existing bundle-size warnings.

## Milestone 6L Findings: Safe Local-Media Deletion

- The download manager now separates non-destructive **Remove record** from a confirmed destructive action. Completed records show **Delete download**; paused, failed, and canceled records show **Delete partial data** so retained bytes are visible and intentional.
- Pause continues to preserve `.part` data for Resume. Completed records may delete only their verified final file; paused, failed, and canceled records may delete only their verified recorded `.part` file. An unrelated final file at the same derived path is never selected by an incomplete record.
- `DELETE /downloads/:id/media` accepts only a stored id. Every candidate must be explicitly claimed by that record, match a fresh derivation from trusted metadata, remain inside the configured root after real-path resolution, and be a regular non-symbolic-link file.
- Final and partial file identities are captured when the backend creates/finalizes them and persisted with the record. Deletion and Resume refuse existing legacy, replaced, or otherwise unverifiable files; missing artifacts can still have their stale records cleared safely.
- Newly started transfers create `.part` files exclusively instead of truncating existing paths, finalization refuses to overwrite an existing destination, and Retry removes only an identity-verified partial after confirming the final destination is free.
- Deletion is blocked when another persisted record resolves to the same existing final/partial path. This protects multiple source records for the same movie or episode from silently invalidating one another. If the artifact is already missing, every stale record can be cleared without entering a shared-path deadlock.
- Lifecycle operations are serialized per record, and destination deletion locks block new same-path creation until the destructive operation and record persistence finish.
- Media deletion happens before record removal. Windows locks and filesystem errors retain the record for retry, while a missing artifact is treated as already removed. Persistence failure after successful file deletion restores an actionable failed record instead of hiding the exceptional state.
- Empty season/title directories are cleaned conservatively from the leaf upward, never recursively and never including the configured root. Nonempty folders and unrelated files remain untouched; empty-directory cleanup failure is a nonfatal warning.
- Record-only deletion rejects queued, downloading, and paused records, plus failed/canceled records that would orphan their sole partial-file claim. When multiple records claim the exact same partial path and matching persisted identity, duplicate records can be removed one at a time while the final owner retains the destructive delete action.
- API responses expose derived shared-destination and safe shared-partial-owner counts, allowing the UI to offer the duplicate escape only when ownership can remain with another verified record.
- Adversarial coverage includes unclaimed same-name files, path tampering, junction escape, identity replacement both before and during deletion, OS removal failure, existing destinations, existing `.part` files, three-record shared paths with and without a real artifact, restart persistence, completed media, and paused partial deletion.
- Bulk title/source/episode/season selection remains intentionally deferred to Milestone 6M; this pass establishes the single-record safety primitive that batch deletion will call.
- Validation after the deletion safety and duplicate-deadlock patch: all 243 Jest tests pass across 29 suites, frontend ESLint passes, the translation-string scan passes, backend syntax checks and `git diff --check` pass, and the production build completes with only the repository's existing bundle-size warnings.

## Milestone 6K.4 Findings: HEAD Resolver Fallback

- Every non-positive exact-file Real-Debrid result now triggers a second, separately visible resolver stage for that row. This includes unknown or protected-error matches as well as potentially false-negative uncached/unavailable results. A verified cached result remains authoritative. A source without an HTTP(S) Stremio download URL receives that explicit reason without making a HEAD or provider-account request.
- The fallback uses HTTP `HEAD` only, follows at most five redirects, applies five-second request timeouts, destroys responses after inspecting headers, and never attaches a body reader or writes media. This pass intentionally does not use a ranged GET.
- Torrentio `downloading_vN.mp4` becomes not cached, `failed_*_vN.mp4` and HTTP `451` become unavailable, and a final successful response with credible media headers becomes the distinct **Ready to download** state. Ready proves current link usability, not Real-Debrid cache state. It supersedes an earlier negative exact-file result and is retained for only five minutes so resolver URLs are not trusted as durable cache evidence.
- HTTP `403`, `405`, `501`, timeouts, redirect loops, malformed redirects, missing media headers, and other network ambiguity remain **Could not safely check** with the detailed reason preserved.
- The provider account is snapshotted before HEAD resolution and reconciled afterward. Only newly created exact-hash torrent IDs are added to the durable cleanup journal and deleted; pre-existing and unrelated entries remain protected.
- The UI keeps completed/total progress and changes the active row label from **Checking Real-Debrid...** to **Checking resolver link...** during the fallback. Completed rows update immediately, and the summary separates cached from link-ready results.
- Validation: all 211 Jest tests pass, frontend ESLint passes, backend syntax checks pass, and the production build completes with only the repository's existing bundle-size warnings.

## Milestone 6K.3 Findings: Provider-Aware Download Safety

- Stream rows are conservatively classified as `alldebrid`, `realdebrid`, or `unknown` from explicit stream markers and addon metadata. Conflicting or absent evidence stays unknown rather than guessing.
- Availability requests and persistent results are provider-scoped: AllDebrid checks include only AllDebrid rows, and Real-Debrid checks include only Real-Debrid rows. One provider's negative result cannot mark or disable the other provider's source URL.
- Each provider row now derives one effective readiness value: current cached, previously cached, unknown, requires caching, or unavailable. Preferred-addon grouping remains the strongest ordering rule.
- A Real-Debrid row verified not cached or unavailable is disabled just like a known-negative AllDebrid row. The button says **Not cached** or **Unavailable**, and the row explains which provider failed.
- `POST /downloads` enforces the same rule. It rejects a negative payload and also re-reads persistent provider history using the exact AllDebrid hash or Real-Debrid source-file key before accepting a job, so removing the frontend disabled state does not bypass known-negative safety.
- At the page level, a valid cache on either provider still supplies a downloadable row. A failing provider's own URL remains blocked; the app does not silently replace it with a different provider or quality.
- Known Torrentio placeholder redirects remain a final failure guard. For provider-identified resolver attempts, successful media refreshes that provider's cache history; a recognized placeholder records a short negative result. Real-Debrid resolver cleanup snapshots existing exact-hash IDs and deletes only newly created IDs if the recognized placeholder path is reached.
- Unknown or unchecked sources retain the existing behavior because absence of a result is not proof of failure.
- Episode/provider discovery now inspects `name`, legacy `title`, addon metadata, provider resolver URLs, and every external-player deep-link variant. Bare `[RD]`, `[RD+]`, `[RD Download]`, `RealDebrid`, and resolver URLs containing `realdebrid` identify Real-Debrid rows; percent-encoded resolver URLs are decoded before extracting a 40-character hash.
- A connected Real-Debrid row no longer makes its control disappear when the addon omitted a checkable hash. It displays a disabled **RD hash unavailable** state explaining why the account-mutating check cannot be performed safely.
- Torrentio `failed_*_vN.mp4` responses, including the observed `failed_infringement_v2.mp4`, are rejected before their video body is requested or written. Direct HTTP `451` media responses also fail as `SOURCE_UNAVAILABLE`. Recognized provider failures update Real-Debrid history as unavailable and run exact-ID resolver cleanup where a hash and connection are available.
- Generic file-size rejection was intentionally avoided because legitimate short-form media can be small; the deterministic failure URL and HTTP status are stronger signals.
- Corrective availability pass: `[AD+]` and `[RD+]` remain provider-identification hints, but no longer become verified cache results by themselves. Only an explicit backend check, completed media download, or durable observation can display a cached result. History loaded while browsing is labeled as previously verified rather than presented as a fresh check.
- Both provider controls remain visible for every populated stream list, including while the local backend is offline. Disconnected providers, providers absent from the current addon filter, and detected rows without a safe hash each display an explicit disabled reason instead of making the control disappear.
- Large title source lists are split client-side into the backend route limits: 100 AllDebrid hashes and 50 Real-Debrid source descriptors per request, for both passive history reads and explicit checks. HTTP validation/provider errors no longer reset the provider connection or masquerade as an offline backend; only a network-level failure does.
- Explicit checks run one visible source at a time and update the matching row as each result returns. The provider control shows completed/total progress, the active row shows which provider is checking it, and an unresolved row exposes the exact safe-matching error in its tooltip instead of leaving the user with only a title-level summary.
- Real-Debrid cleanup is per source, not deferred until the full title scan: each temporary torrent ID is removed and verified in that source check's `finally` block before the next source begins. The former all-at-once frontend response merely made the account removals appear delayed.
- Download outcomes feed back into availability immediately. `SOURCE_NOT_READY` becomes not cached; any other failed provider resolver transfer becomes unavailable. Negative download evidence replaces an older positive and clears the five-minute in-memory result so an explicit provider recheck is live. A later successful download or explicit positive check restores cached status.
- Validation: all 195 Jest tests pass, frontend ESLint passes, backend syntax checks pass, and the production build completes with only the repository's existing bundle-size warnings.

## Milestone 6K.2 Findings: Explicit Real-Debrid Source Availability

- Added a disclosed **Check Real-Debrid** action beside the existing AllDebrid control. Browsing, opening, or filtering a title reads only local history and never contacts or mutates Real-Debrid automatically.
- The check uses only documented Real-Debrid operations: snapshot the exact hash's existing account IDs, add a temporary magnet, wait for file metadata, select exactly one safely matched source file, observe its state briefly, then delete and verify the exact temporary ID.
- Availability is source-file-specific rather than hash-only. History keys combine the info hash with the Stremio `fileIdx`, filename, and video size so separate episodes/files in the same torrent do not inherit one another's result.
- File matching prefers exact path/name and size evidence, then conservative file-index or single-video fallbacks. Ambiguous multi-file torrents are left **Unknown** without selecting any file.
- Only `downloaded` with `progress: 100` is accepted as **Cached on Real-Debrid**. A persistent post-selection state such as `queued`, or observed transfer activity, is **Not cached**. HTTP `451` / provider infringement code `35` is **Unavailable**.
- Current cached, previously verified cached, unknown, not-cached, and unavailable sources receive separate badges and local ordering. Preferred-addon grouping remains the strongest sorting rule. Milestone 6K.3 later connects the provider-specific result to the matching provider row's download safety.
- Observations persist atomically in `%LOCALAPPDATA%\Custom Stremio\realdebrid-availability-history.json`: cached results expire after 30 days, history-loaded cached results are labeled **Previously cached**, not-cached results expire after 15 minutes, and unavailable results expire after 24 hours. Later definitive download/check evidence replaces older history for the same exact source file.
- Temporary torrent IDs are written to `%LOCALAPPDATA%\Custom Stremio\realdebrid-pending-cleanup.json` before file selection. Failed cleanup survives restart and is retried at backend startup; disconnect is blocked while cleanup remains pending so the credential required for deletion is preserved.
- Existing same-hash account torrents are protected. A lost add response triggers exact-hash reconciliation against the pre-check snapshot, and only newly observed IDs become eligible for cleanup.
- The disabled historical `instantAvailability` diagnostic was removed from production code and routes. It remains documented only as forensic evidence that provider error code `37` made it unusable.
- This milestone does not add a Real-Debrid download/resolver action. Actual downloads still use the original Stremio-provided URL.
- Validation: all 185 Jest tests pass, frontend ESLint passes, backend syntax checks pass, and the production build completes with only the repository's existing bundle-size warnings.

## Milestone 6K.1 Findings: Secure Real-Debrid Foundation

- Added Real-Debrid to **Downloads -> Download options**, separate from upstream Stremio Settings.
- Authentication follows the documented open-source device workflow: the backend requests a user code, polls for account-bound client credentials after user approval, exchanges the device code for access/refresh tokens, and reads the account profile.
- Client credentials, access tokens, and refresh tokens are stored only in the versioned local backend settings file. Frontend responses expose only connection, username, user ID, and premium status.
- Expired access tokens refresh through the backend with a single shared refresh operation. Disconnect revokes the current access token before removing local credentials.
- Added an explicit diagnostic for the historical `GET /torrents/instantAvailability/{hash}` route. It sends no torrent, magnet, file selection, or deletion request and is never called automatically by source browsing.
- The current official Real-Debrid method list no longer displays that instant-availability route, although its old response schema remains on the official page. Therefore this milestone does not use its results for badges, sorting, or download decisions until authenticated live verification succeeds.
- Authenticated live verification completed on July 18, 2026:
  - Account connection survived a backend restart and restored the sanitized premium account state.
  - A hash previously verified cached through AllDebrid and a deliberately nonexistent hash both reached Real-Debrid but returned provider error code `37`, `disabled_endpoint`.
  - A read-only `/torrents` snapshot contained 53 account items both before and after the probe, with the exact ID list unchanged. The probe created no account torrent.
  - Conclusion: the historical route is safely read-only but unusable. It must not power availability UI or decisions.
- Controlled documented-workflow test on July 19, 2026:
  - `addMagnet` created a visible entry in `waiting_files_selection`; this status alone did not reveal cache state and did not start peer downloading.
  - After selecting only the largest video file, the torrent reached `downloaded` with `progress: 100` in under one second and remained there through a five-second observation window. This candidate was cached on Real-Debrid even though the initial account entry looked unresolved.
  - The exact newly returned torrent ID was deleted with HTTP `204`, verified absent through `/torrents/info/{id}`, and the account torrent count returned to its original 53.
  - Conclusion: the documented add/select/info flow can positively identify an instantly cached torrent, but an uncached controlled test is still required to measure the transition and cleanup window before production implementation.
- Cross-provider candidate test on July 19, 2026:
  - All five hashes stored locally as uncached by AllDebrid were tested as controlled Real-Debrid candidates.
  - Two became `downloaded`/100% within roughly 100 ms after selection, proving that an AllDebrid-negative observation cannot be reused as a Real-Debrid-negative result.
  - Three were rejected with HTTP `451` during `addMagnet`, before a torrent ID existed; no selection, download activity, or cleanup was possible or necessary for those requests.
  - No eligible candidate entered `downloading`, so the real uncached post-selection transition remains unverified.
  - Every created test ID was deleted with HTTP `204` and verified absent. Account count remained at 53 before and after the complete test series.
- User-supplied uncached-hash test on July 19, 2026:
  - `addMagnet` produced `waiting_files_selection` with selectable video metadata.
  - At 363 ms after selecting the largest video file, Real-Debrid reported `queued` with `progress: 0` rather than the cached path's immediate `downloaded`/100% result.
  - The exact new ID was deleted with HTTP `204`; absence was verified. The complete account torrent ID list and count (55) were identical before and after.
  - The temporary entry existed for about 1.2 seconds total and was removed before any measured progress or peer speed appeared.
  - This completes live evidence for both branches: immediate `downloaded`/100% is cached; a non-downloaded post-selection state is not instant and must be cleaned up immediately.
- Existing AllDebrid behavior, preferred-addon sorting, and original Stremio download URLs remain unchanged.
- Next pass: implement the explicit, restart-safe Real-Debrid check around the now-validated cached, queued, rejection, and cleanup paths. Only `downloaded`/100% is positive; every other post-selection state is conservatively not instant and triggers exact-ID cleanup. No AllDebrid result may be assumed equivalent across providers.

## Milestone 6J Findings: Hybrid AllDebrid Availability and Resolver Cleanup

- Hash-aware stream browsing:
  - Torrent hashes are read from native `stream.infoHash` values or conservatively extracted from Torrentio download/stream/magnet URLs only when exactly one 40-character hash is present.
  - Opening or filtering a title reads only local availability history. It does not upload a magnet or contact AllDebrid.
  - Connected users receive an explicit **Check availability** control with clear disclosure that the check briefly creates and removes temporary account magnets.
  - Preferred-addon grouping remains the strongest ordering rule. Inside each addon tier, current cached, previously verified cached, unknown, and not-cached sources are ordered in that sequence.
- Persistent availability history:
  - Durable observations are stored atomically in `%LOCALAPPDATA%\Custom Stremio\alldebrid-availability-history.json` and survive backend restarts and account disconnects.
  - Positive cached observations remain useful for 30 days and are displayed as **Previously verified cached** when loaded from history. Not-cached observations expire after 15 minutes, unavailable observations expire after 24 hours, and expired or absent observations appear as unknown.
  - Explicit check results, successful real-media downloads, and known Torrentio placeholder responses all refresh the same history record.
  - Later definitive download or provider-check evidence replaces older history for the same hash, preventing a stale positive from surviving a failed resolver attempt.
  - A separate five-minute in-memory protection window prevents repeated clicks from immediately mutating the account again.
- Resolver safety:
  - Before resolving a hash-bearing stream identified as AllDebrid by its addon metadata, the backend snapshots only preexisting AllDebrid magnet IDs with that exact hash.
  - A successful media download refreshes the hash as cached and continues using the original Stremio URL.
  - A Torrentio `downloading.mp4` / `downloading_vN.mp4` redirect stops before the placeholder body is written, marks the record failed with `SOURCE_NOT_READY`, identifies newly created exact-hash magnet IDs, journals and deletes only those IDs, verifies cleanup, and stores a short not-cached observation.
  - Preexisting matching magnets and unrelated account magnets are never eligible for resolver cleanup. Failed deletions remain in the existing restart-safe cleanup journal.
  - If an explicit upload response is lost, the backend reconciles the affected hashes against the pre-check snapshot and journals/deletes any exact new IDs it can identify before returning the original error.
- Deferred:
  - Real-Debrid fallback is the next provider pass.
  - Clear availability history UI, automatic page-load provider checks, explicit send-to-debrid, batch episode/source selection, and `stremio-core` changes remain out of scope.
- Validation:
  - All 157 Jest tests pass, frontend ESLint passes, backend syntax checks pass, and the production build completes with only the repository's existing bundle-size warnings.

## Milestone 6I Findings: AllDebrid Cached Source Availability

- Verified provider contract:
  - Authenticated live testing confirmed the old undocumented `/v4.1/magnet/instant` endpoint returns `404 Endpoint doesn't exist` and is not usable.
  - The supported AllDebrid flow is PIN authentication followed by `POST /v4/magnet/upload`; its `ready` field reports whether the torrent was already available.
  - The upload response remains available only as an explicit backend capability because it mutates the account. It is not called while browsing, filtering, or sorting streams.
  - Readiness labels never unlock or replace Stremio links. The existing `externalPlayer.download` URL remains the exact source submitted to the local download scheduler.
- Secure local integration:
  - Added the current `/v4.1/pin/get` and `/v4/pin/check` flow under **Downloads -> Download options**, separate from upstream Stremio Settings.
  - The API key is returned only to and stored only by the local backend. Frontend responses expose connection/profile state but never the key.
  - AllDebrid requests are serialized and rate-limited. Input is deduplicated and restricted to valid 40-character torrent info hashes.
- Explicit temporary-magnet capability:
  - Each check snapshots pre-existing account magnet IDs before uploading, and only newly created IDs are eligible for cleanup. Existing magnets are never deleted, including an identical magnet that was already present.
  - Newly created ready and not-ready magnets are deleted immediately. Cleanup uses retries, verifies IDs are absent from a fresh status snapshot, and writes unfinished IDs to `alldebrid-pending-cleanup.json` for restart recovery.
  - AllDebrid does not provide a documented read-only cache endpoint. A not-ready upload may begin provider-side peer processing briefly before immediate deletion, so the app does not invoke this flow automatically.
  - Results use a five-minute in-memory TTL when the explicit endpoint is called.
- Safe stream and record UX:
  - Preserved `infoHash`, `fileIdx`, `behaviorHints.filename`, and `behaviorHints.videoSize` through download payloads and persistent records.
  - Torrentio `[AD+]` identifies an AllDebrid source but is not trusted as a verified cache result. A compact cached badge and cache-first ordering require a backend observation.
  - Live testing proved `[AD Download]` is not a definitive negative cache result: a row with that label can resolve to the real cached file. Those rows therefore remain **unknown**, usable, and unsorted rather than being falsely blocked.
  - Classification uses only the stream metadata already returned by the addon. Browsing and sorting make no AllDebrid or Torrentio network request and create no magnet.
  - Direct-link streams without a recognized marker remain unchanged. Local completed/downloaded state remains stronger than provider readiness.
  - The downloader inspects each redirect target before requesting its body. Torrentio `downloading.mp4` and versioned `downloading_vN.mp4` placeholders fail as `SOURCE_NOT_READY`, are never finalized as completed media, and tell the user to choose another source or retry later.
  - A provider label can become stale; the redirect guard is the final safety net for the known Torrentio placeholder family.
- Validation and remaining work:
  - Added focused coverage for PIN/auth request shapes, Bearer auth, hash validation/deduplication, ready/not-ready results, pre-existing ID protection, TTL caching, failed cleanup persistence, restart recovery, settings migration, exact Stremio download URL preservation, local marker classification, and redirect rejection before body/file writing.
  - This milestone was superseded by the hybrid persistent-history and resolver-cleanup work in Milestone 6J.
  - Real-Debrid fallback, batch episode/source selection, watched progress, filesystem discovery, metadata backfill, and media-file deletion remain separate passes.

### Live Torrentio Resolver Findings

- A ready copied Torrentio download link returned HTTP `302` to an AllDebrid media host. A one-byte range request returned HTTP `206` and a total media size of `3,593,154,342` bytes, confirming that the real file was immediately available.
- A not-ready copied Torrentio download link returned HTTP `302` to `https://torrentio.strem.fun/videos/downloading_v2.mp4`.
- Resolving that not-ready link created a new AllDebrid magnet before returning the placeholder. The account changed from 82 to 83 magnets; the new item had status `Downloading`, status code `1`, and zero downloaded bytes at observation time.
- The Torrentio download URL contained exactly one 40-character info hash, and it exactly matched the hash of the newly created AllDebrid magnet. This provides a safe association key for targeted cleanup.
- The test-created magnet was deleted by exact ID and verified absent, returning the account to 82 magnets.
- Consequence: placeholder interception prevents a bogus local media file, but it does not by itself stop provider-side processing. The production failure path should snapshot/match by extracted hash and delete only the exact new magnet created by the resolver request.

## Milestone 6H Findings: Manual Download Queue Reordering

- Persistent queue ordering:
  - Added a scheduler move operation for exact one-based positions plus complete-order restoration for persistence rollback.
  - The backend stores `queueOrder` only when the user manually changes the waiting order. Untouched and newly appended records continue using `queuedAt` FIFO.
  - Retry and Resume clear any previous manual position and enter at the back. When a queued transfer starts, its obsolete stored order is removed.
  - Restart recovery prioritizes saved manual order, preserves it for resumable partial records, and uses timestamp ordering as the legacy/default fallback.
- Reorder API and Downloads experience:
  - Added `PATCH /downloads/:id/queue` with a validated one-based `position`; only genuinely waiting queued records are accepted.
  - Expanded global activity rows now expose compact Top, Up, and Down controls where each action is valid.
  - Reorder actions use the existing per-record action lock, inline error treatment, silent refresh, and live queue-position response model.
  - Active, paused, completed, failed, and canceled records remain non-reorderable. A single waiting record shows no redundant movement controls.
- Validation and remaining work:
  - Added scheduler coverage for movement, bounds, dispatch order, complete-order restoration, and persisted manual-order sorting.
  - Added client request validation and lifecycle integration coverage for rejected active/out-of-range moves, live position changes, actual dispatch order, and persistence across backend restart.
  - Backend syntax checks pass, all 135 Jest tests pass, ESLint passes, and the production webpack build completes with only the existing bundle-size warnings.
  - Multi-title/episode batch downloads, debrid/hash availability, watched progress, filesystem discovery, metadata backfill, and media-file deletion remain separate passes.

## Milestone 6G Findings: Visible Download Queue Positions

- Live backend queue metadata:
  - `GET /downloads`, `GET /downloads/:id`, new-download responses, Retry, and Resume now decorate waiting records with a one-based `queuePosition` and current `queueLength`.
  - Position `1` means the record is next to receive a free scheduler slot. Positions are derived from the live FIFO scheduler and are never written into persistent download records.
  - The API safely represents the brief queued-to-active handoff as a queued record with no numbered position, allowing the frontend to display Starting instead of stale queue information.
- Downloads experience:
  - The global activity panel distinguishes actively downloading, queued, and paused work instead of grouping every lifecycle state under a generic Active label.
  - Waiting rows display Next in queue or their numbered position, remain ordered by the real FIFO scheduler, and retain Pause and Cancel actions.
  - Title download panels and focused movie/show detail rows use the same queue labels and expose the full `position of total` context.
  - Aggregate transfer percentage, speed, and ETA now use only genuinely downloading records, so queued and paused bytes do not distort active progress.
- Validation and remaining work:
  - Added frontend presentation coverage for active/queued/paused ordering, queue position validation, and transfer-only aggregate progress.
  - Extended backend integration coverage for initial positions, position compaction after cancellation, and Resume entering at the back of the queue.
  - Backend syntax checks pass, all 131 Jest tests pass, ESLint passes, and the production webpack build completes with only the existing bundle-size warnings.
  - Manual reordering, batch downloads, debrid/hash availability, watched progress, filesystem discovery, metadata backfill, and media-file deletion remain separate passes.

## Milestone 6F Findings: Download-Manager Concurrency Setting

- Persistent backend settings:
  - Added a separate versioned `backend-settings.json` store under the existing local backend data directory, using atomic temporary-file replacement.
  - The saved `downloads.maxConcurrentDownloads` value overrides the environment fallback on future starts. `CUSTOM_STREMIO_MAX_CONCURRENT_DOWNLOADS` remains useful only when no saved choice exists yet.
  - Invalid or unsupported settings documents stop backend startup instead of silently discarding a user's configuration.
- Runtime settings API:
  - Added `GET /settings` and `PATCH /settings` for the local download concurrency value and its accepted limits.
  - The backend accepts any positive safe integer plus the explicit `unlimited` mode, saves the new setting before applying it, and leaves the active scheduler unchanged if persistence fails.
  - Raising the limit immediately dispatches additional queued work. Lowering it does not pause or cancel existing transfers; new work waits until the active count falls below the new limit.
- Download manager experience:
  - Added a manager-local Download options panel to the global Downloads page, keeping custom download controls separate from Stremio's original Settings experience.
  - The manager offers quick choices for `1`, `2`, `3`, or `4` downloads, a validated Custom whole-number field, and an explicit Unlimited option with a resource-usage warning.
  - The control loads only when opened, saves without requiring a restart, shows an in-progress state, preserves the previous selection on failure, and offers an explicit Retry state when the backend is offline during initial load.
  - Fixed the initial UI implementation's React development lifecycle guard, which allowed `GET /settings` to finish but ignored its result and left the control stuck on Loading.
  - The UI explains that changes apply immediately without interrupting active transfers.
- Tests and remaining work:
  - Added settings-store coverage for fallback, persistence, malformed documents, and invalid values.
  - Added scheduler coverage for increasing and decreasing live concurrency plus API integration coverage for immediate dispatch and saved-value restoration after restart.
  - Backend syntax checks pass and all 129 Jest tests pass. ESLint and the production webpack build pass with only the existing bundle-size warnings.
  - Visible queue positions are the next focused UI pass. Manual reordering, batch downloads, and broader download-folder/player settings remain separate work.
  - Debrid/hash availability, watched progress, filesystem discovery, metadata backfill, and media-file deletion remain tracked for later passes.

## Milestone 6E Findings: FIFO Download Queue and Concurrency Control

- Scheduler foundation:
  - Added an isolated backend scheduler that dispatches download tasks in first-in, first-out order without changing the downloader's byte-transfer responsibilities.
  - The backend runs at most two transfers concurrently by default. `CUSTOM_STREMIO_MAX_CONCURRENT_DOWNLOADS` accepts a positive integer or `unlimited`; missing or invalid values safely use the default.
  - `GET /health` now reports the configured limit plus current active and queued counts for local diagnostics.
  - New records include `queuedAt`, and Retry/Resume refresh it when the existing record enters the back of the queue again.
- Lifecycle integration:
  - New downloads, retries, and resumes all pass through the same scheduler instead of starting directly.
  - Completing or failing an active transfer releases its slot. Pausing or canceling an active transfer releases its slot after the transfer state is finalized, allowing the next waiting job to start.
  - Pausing, canceling, or deleting a waiting record removes it from the scheduler before it can open a source request.
  - The existing frontend already renders `queued` records, polls while queued/downloading work exists, and exposes Pause/Cancel, so this backend pass required no new UI action model.
- Persistence and restart behavior:
  - Records that were genuinely waiting remain `queued` across backend restarts and are restored in `queuedAt` order.
  - Records that were actively `downloading` when the process stopped still recover as `paused`, preserving the explicit user-controlled resume behavior from Milestone 6D.
  - A queued resumed transfer revalidates its partial file on startup before it is allowed back into the scheduler; invalid partial state is kept paused with an actionable error.
  - Shutdown stops new dispatch before the final record flush so waiting work cannot accidentally start while the process is closing.
- Tests and remaining work:
  - Added unit coverage for concurrency limits, FIFO order, queued removal, failure slot release, shutdown dispatch blocking, configuration parsing, and persisted ordering.
  - Added API integration coverage proving a waiting job does not contact its source early, queued cancellation never starts, Pause hands the slot to the next job, Resume re-enters the queue, and waiting jobs survive restart.
  - Backend syntax checks pass and all 118 Jest tests pass. ESLint and the production webpack build also pass with only the existing bundle-size warnings.
  - Frontend Settings for the concurrency value, visible queue positions, manual queue reordering, and batch downloads remain separate passes.
  - Debrid/hash availability, watched progress, filesystem discovery, metadata backfill, and media-file deletion remain tracked for later passes.

## Milestone 6D Findings: Pause, Resume, and Partial-File Recovery

- Resumable transfer engine:
  - New transfers write to a sibling `.part` file and move that file to the final media path only after the response completes successfully.
  - Pausing preserves the partial file and its trusted byte count. Resuming derives the path from stored media metadata, measures the actual partial file, and requests the remaining bytes with an HTTP `Range` header.
  - Non-zero resumes require a `206 Partial Content` response whose `Content-Range` starts at the requested byte. A source that ignores the range and returns `200` fails safely without appending duplicate data.
  - Strong `ETag` or `Last-Modified` validators are retained when available and sent with `If-Range` so a changed remote representation is not silently joined to old partial bytes.
  - A valid `416` response whose complete length exactly matches the existing partial file can finalize the transfer safely.
- Backend lifecycle and persistence:
  - `POST /downloads/:id/pause` now pauses queued/downloading records; `POST /downloads/:id/resume` validates and restarts paused records from the measured partial-file offset.
  - Cancel works for paused records and preserves the partial artifact. Retry remains the explicit restart-from-zero path and removes both the derived final file and `.part` artifact first.
  - Records interrupted by backend shutdown are restored as `paused`, not `failed`, so the user can explicitly resume them after restart. Existing paused records remain paused.
  - Transfer progress after resume uses session bytes for speed calculation while preserving total downloaded bytes and overall progress.
- Frontend controls:
  - Title download rows, focused Downloads details, and the global activity panel now expose Pause or Resume according to record state, alongside existing Cancel/Retry actions.
  - Paused records remain visible as active work but do not keep background polling alive when no transfer is currently running.
  - Action locking and inline errors use the existing lifecycle-control treatment so repeated clicks cannot launch conflicting operations.
- Validation and remaining work:
  - Added unit coverage for resume eligibility, trusted partial-file sizing, range parsing, and resumed progress calculations.
  - Added backend integration coverage for pause/resume byte integrity, `Range` plus `If-Range`, successful completion, and safe failure when a source ignores byte ranges.
  - Backend syntax checks and ESLint pass, all 110 Jest tests pass, and the production webpack build completes with only the existing bundle-size warnings.
  - Queue ordering and configurable concurrency are the next lifecycle pass. Multi-file selection can build on that scheduler.
  - Debrid/hash availability, watched progress, filesystem discovery, metadata backfill, and media-file deletion remain tracked for later passes.

## Milestone 6C.1 Findings: Retry Failed and Canceled Downloads

- Backend lifecycle:
  - Added `POST /downloads/:id/retry` for inactive `failed` and `canceled` records. Active and completed records return a conflict instead of starting an invalid duplicate transfer.
  - Retry reuses the existing record id and preserves title, episode, artwork, source, and destination metadata so failed rows do not accumulate as duplicates.
  - Progress, byte totals, speed, ETA, completion time, and error state reset before the record returns to `queued`.
  - New records track `attemptCount` and `lastAttemptAt`; legacy records remain compatible and treat their first retry as attempt two.
- File and persistence safety:
  - The retry destination is derived from trusted record metadata rather than accepting the stored or caller-supplied path as a deletion target.
  - A stale partial artifact at that derived destination is removed before retrying, and a cleanup failure leaves the record failed/canceled with an actionable API error.
  - The reset `queued` record is persisted before the background transfer restarts. Persistence failure restores the previous in-memory record and does not launch the retry.
- Frontend behavior:
  - Failed and canceled records expose a shared `Retry` action in both title-specific panels and focused global Downloads details.
  - Retry uses the same per-record action lock and inline failure treatment as Cancel, Play, Open Location, and Remove Record.
  - Successful retry immediately updates the existing row; normal active polling then supplies live progress and the global activity bar.
- Tests and remaining work:
  - Added coverage for retry status guards, legacy attempt metadata, trusted derived-path cleanup, transfer-state reset, and completed-file protection.
  - Added an end-to-end backend test that fails a real local HTTP transfer, retries the same record after the source recovers, and verifies the completed replacement file.
  - Full ESLint passes, all 100 Jest tests pass, backend syntax checks pass, and the production webpack build completes with only the existing size warnings.
  - Pause/Resume remains deferred until the downloader supports validated HTTP byte ranges, append-safe writes, partial-file state, and restart recovery.
  - Queue ordering and configurable concurrency follow resumable transfers; debrid/hash availability, watched progress, filesystem discovery, and media-file deletion remain tracked.

## Milestone 8C.2 Findings: Global Download Activity and Library Status Polish

- Global activity:
  - Active transfers now produce one compact, byte-weighted progress bar at the top of the Downloads page instead of a redundant Active count chip.
  - The aggregate percentage uses total downloaded bytes divided by total expected bytes across all active transfers. It becomes indeterminate when any active response has no known total rather than displaying a misleading percentage.
  - Expanding the bar shows every active file with title/episode context, individual progress, transferred size, combined speed/ETA context, action errors, and the existing real Cancel action.
  - The activity bar remains available while browsing a focused movie/show detail page.
- Poster library cleanup:
  - Removed the explanatory page paragraph, media-type subtitle, and separate details chevron. The poster is the single entry point into title details.
  - Increased spacing above the poster grid so hover elevation does not crowd the section description.
  - Downloading movies show a circular progress treatment in the poster's top-right; completed movies show the direct Play control instead of a redundant Ready badge.
  - Shows display a unique downloaded-episode count in the top-right. Attention remains a separate warning only when a record actually needs intervention.
- Season browsing:
  - Show details now separate records with a season selector and display one season at a time.
  - Records without season metadata remain accessible under `Other episodes`.
  - Episode badges count unique episodes rather than duplicate local versions of the same episode.
- Deferred transfer controls:
  - Cancel is available now because the backend can abort an active transfer safely.
  - Retry should be the next small lifecycle feature for failed/canceled records.
  - Real Pause/Resume requires byte-range requests, resumable partial-file state, validation of remote range support, and restart recovery; the current placeholder endpoints must continue returning `501` until that backend work is complete.
  - Queue ordering, multi-file batch downloads, and a user-selectable concurrency limit (`1`, `2`, or more simultaneous transfers) follow the resumable-transfer work.
  - Watched/continue state, debrid/hash availability, metadata backfill, media-file deletion, filesystem discovery, and automatic partial-file cleanup remain tracked and deferred.

## Milestone 8C.1 Findings: Downloads Detail Polish

- Rich title metadata:
  - New download records now preserve the title logo, summary, runtime, release information, released date, and Stremio metadata links in addition to poster/background/episode artwork.
  - The focused detail hero derives and displays year/release range, runtime, IMDb score, genres, cast, and directors from the same metadata used by the normal Stremio title page.
  - Older persisted records remain valid but are not retroactively enriched; their detail pages omit metadata that was not present when they were created.
- Interaction and layout:
  - Clicking the poster surface or title enters the focused detail view, while the explicit poster Play button remains the movie quick-play action.
  - Replaced the always-visible Titles/Active/Ready/Needs Attention dashboard with a compact contextual strip that appears only for active transfers or records needing attention.
  - Added responsive content gutters and contained the detail hero so controls and text no longer sit directly against viewport edges.
- File location:
  - Added `POST /downloads/:id/open-location` and a detail-row `Open location` action.
  - The backend resolves the path only from the stored record, selects an existing media file in Windows File Explorer, and otherwise opens its known parent folder.
  - Arbitrary caller-supplied filesystem paths are not accepted.
- Validation:
  - Added File Explorer launcher tests plus rich metadata payload/grouping/persistence coverage.
  - Full ESLint passes, all 92 Jest tests pass, backend syntax checks pass, and the production webpack build completes with only the existing size warnings.

## Milestone 8C Findings: Streaming-Style Library Navigation

- Library navigation:
  - Movies and shows are now presented as poster media cards rather than visible download jobs.
  - Removed inline card expansion/accordions. A separate focused title view prevents one show from creating an indefinitely tall mixed-title library page.
  - Returning from the focused title view restores the previous library-grid scroll position.
- Movie behavior:
  - A movie card's primary poster/title action plays the newest completed local file immediately.
  - The newest completed selection is deterministic and ignores newer active/failed records.
  - A separate chevron opens the focused title view to choose another version or manage active/failed records; single-file movies no longer require an episode-style expansion interaction.
  - Active or failed movies without a playable record open their focused detail view instead of offering a misleading Play action.
- Show behavior:
  - A show's primary Browse Episodes action and secondary chevron open a focused title view containing its downloaded episodes.
  - Episode lists no longer expand inside the main poster grid.
  - Episode rows prioritize thumbnail, episode title, season/episode number, file size, playable state, and a direct Play action.
  - The future primary Continue/Play action should use watched/progress history to select the correct episode and resume point. Do not guess and label an arbitrary episode as Continue before that data exists.
  - Until history integration is implemented, the show card uses the safe Browse Episodes label and does not guess a continuation target.
- Card and detail presentation:
  - Added a clear primary action overlay to posters and a visually separate chevron for entering title details.
  - Long media and episode titles are clamped to the available width while preserving full text through labels/tooltips.
  - Default record surfaces show thumbnail, title, season/episode, file size, progress/state, and primary actions.
  - Addon name, stream name, local path, and timestamps now live behind a secondary `Download info` disclosure.
  - Existing Play, Cancel, and Remove Record actions remain available, including the explicit notice that removing a record leaves the media file on disk.
- Tests and validation:
  - Added coverage for newest-completed playback selection, title-level Stremio links, and media-group playable-record presentation.
  - ESLint, the complete Jest suite, and the production webpack build pass.
- Future integration points:
  - Watched/progress integration supplies Continue Watching target selection, resume time, progress bars, and next-episode behavior.
  - Debrid/hash availability should decorate the stable poster/title/detail model instead of adding more information to raw download cards.
  - The title view should be designed so movie versions, episode downloads, availability, and later file-management actions can coexist without returning to inline accordions.

## Milestone 8B Findings: Media-First Downloads Library

- Artwork data flow:
  - Added optional `poster`, `background`, and `videoThumbnail` fields to the frontend download payload and backend record shape.
  - New records preserve title and episode artwork through the existing persistent record store without a storage-version migration.
  - Existing records remain compatible; missing artwork uses a branded fallback instead of breaking or hiding the record.
- Media grouping:
  - The global Downloads page now groups records by `type + metaId`, with a normalized title fallback for legacy records lacking an id.
  - Each movie/show is represented once with a poster-led media card rather than being repeated across flat status sections.
  - Groups are ordered by latest activity; series episodes are ordered by season and episode for predictable browsing.
- Browsing and actions:
  - Selecting a title expands its movie/episode downloads with landscape thumbnails, progress, status, errors, file information, and existing Play/Cancel/Remove controls.
  - Active title groups start expanded so transfer progress remains visible.
  - Cards expose aggregate Active, Ready, and Needs Attention counts and retain a link to the matching Stremio title or episode.
  - Responsive layouts preserve the poster hierarchy and collapse detail rows cleanly on smaller screens.
- Tests:
  - Added payload coverage for optional artwork metadata.
  - Added media grouping, aggregate-state, series ordering, legacy fallback, and non-mutation coverage.
  - Extended persistence coverage to confirm artwork survives record-store round trips.
- Deferred behavior:
  - Existing persisted records are not retroactively backfilled from Stremio metadata; they use artwork fallbacks. Downloads created after this milestone carry artwork automatically.
  - Debrid/hash availability, metadata backfill, open folder, pause/resume, watched integration, media-file deletion, and filesystem discovery remain deferred.

## Milestone 8A Findings: Global Downloads Library

- New route and navigation:
  - Added `#/downloads` to the application router and route-regexp coverage.
  - Added a Downloads destination to the shared desktop/mobile navigation using the existing Stremio download icon.
  - The generic navigation tab supports an explicit inactive icon for icon families without an `-outline` variant.
- Shared frontend architecture:
  - Added `src/customStremio/useDownloadRecords.js` as the shared controller for title-specific and global record queries.
  - Initial loading, silent polling, identical-snapshot suppression, offline record retention, and per-record action locks/errors now have one implementation.
  - Migrated `MetaDetails` to the shared controller while preserving title-panel and stream-row record state.
  - Added a shared responsive `DownloadRecordCard` used by both the title panel and global library.
- Global library behavior:
  - Added summary counts and separate `Active`, `Ready to play`, and `Needs attention` sections.
  - Records are sorted newest-first inside each section and link back to their title/episode when metadata is available.
  - The page polls only while active records exist, keeps visible records during backend outages, and supports manual refresh/retry.
  - Existing Play, Cancel, and Remove Record actions are available with per-record busy and error feedback.
  - Removing a record continues to preserve its media file.
- Presentation:
  - Responsive one/two/three-column record layout with streaming-library hierarchy, progress bars, status badges, compact summaries, and purposeful loading/empty/offline states.
  - The existing title-specific panel uses the compact variant of the same card.
- Known UX limitation and follow-up:
  - Current records do not contain poster or episode-thumbnail metadata, so the global page is still text/record-oriented and downloads from different titles share the same flat status sections.
  - The next pass should add media artwork to the frontend payload/backend record, preserve it through persistence, and group the library by movie/show with expandable or clearly nested episodes.
  - This media-first pass should happen before debrid/hash highlighting so later availability states attach to a stable, browseable library design.
- Tests:
  - Added pure coverage for record grouping, newest-first sorting, and title/episode detail links.
  - Extended route tests for the exact `/downloads` route.
- Deferred behavior:
  - Debrid/hash availability, open folder, pause/resume, watched integration, media-file deletion, and filesystem discovery remain deferred.
  - No backend or `stremio-core` files were changed in this milestone.

## Milestone 6B Findings: Persistent Download Records

- Files changed:
  - `local-backend/downloadRecordStore.js`
  - `local-backend/server.js`
  - `local-backend/README.md`
  - `tests/downloadRecordStore.spec.js`
  - `docs/CUSTOM_STREMIO_BACKEND_API.md`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- Storage behavior:
  - Download metadata is stored in a versioned JSON document under `%LOCALAPPDATA%\Custom Stremio` by default.
  - `CUSTOM_STREMIO_DATA_DIR` can override the metadata directory without changing the media download folder.
  - Writes use atomic temporary-file replacement and debounce frequent progress updates.
  - New queued records are persisted before their background transfer begins.
- Restart recovery:
  - Completed, failed, and canceled records are restored and remain visible after backend restart.
  - Completed records remain available to both panel and stream-row Play actions when the media file exists.
  - Interrupted queued/downloading/paused records are restored as `failed` with an explicit interruption error because resume is not implemented.
  - Removed records are omitted from persistent storage while their media files remain untouched.
  - Invalid or unsupported metadata documents stop startup instead of being silently overwritten.
- Upgrade note:
  - The first restart from the old in-memory backend cannot recover records that the old process never wrote; persistence applies to records created or visible after the updated backend starts.
- Deferred behavior:
  - Automatic resume, partial-file cleanup, global downloads UI, open folder, watched integration, and debrid/hash availability remain deferred.

## Milestone 9C Findings: Persistent In-App Video Player Selection

- Player selection now lives in the fork-owned **Downloads -> Download options** interface rather than upstream Stremio Settings.
- A backend-owned native Windows file dialog lets the user point directly to an `.exe`; browser file inputs are not used because they hide the real local path.
- The backend validates that the selection is an absolute, existing `.exe` file before atomically persisting it in `backend-settings.json`.
- The saved selection applies to the next Play action immediately and survives backend restarts. No server restart or environment setup is required.
- Existing concurrency and AllDebrid settings preserve the player path when they are changed, and version-one/version-two settings migrate without losing their existing values.
- `CUSTOM_STREMIO_PLAYER_PATH` remains a backward-compatible startup fallback only when no saved player selection exists. No installation directories are scanned or guessed.
- The selector endpoint is protected by the trusted-local-origin policy, launches PowerShell without a shell command, and passes the initial directory through an environment value rather than interpolating paths into script source.
- Validation: all 164 Jest tests, frontend ESLint, backend syntax checks, diff checks, and the production build pass; webpack reports only the repository's existing bundle-size warnings.

## Milestone 9B Findings: Play Completed Downloads from Stream Rows

- Files changed:
  - `src/routes/MetaDetails/MetaDetails.js`
  - `src/routes/MetaDetails/StreamsList/StreamsList.js`
  - `src/routes/MetaDetails/StreamsList/Stream/Stream.js`
  - `src/routes/MetaDetails/StreamsList/Stream/styles.less`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- Completed stream behavior:
  - A matching completed download now shows a prominent `Play Download` control instead of a passive `Downloaded` state.
  - Selecting it uses the same verified backend `/play` action and configured MPC-HC path as the title downloads panel.
  - The control shows `Opening...` and becomes temporarily unavailable while the launch request is active.
  - Playback failures appear inline on the affected stream row and remain visible in the downloads panel through shared per-record error state.
- Interaction safety:
  - The download/play control prevents the parent stream row click, so launching the local file does not also open the original remote stream.
  - Panel and stream-row controls share one per-record action lock, preventing concurrent play/remove actions for the same record.
  - Queued, downloading, and paused rows remain status-only controls; new streams retain the existing Download behavior.
- Deferred behavior:
  - Persistent records, global downloads, open folder, watched integration, and debrid/hash availability remain deferred.

## Milestone 9A Findings: Play Completed Downloads from the Panel

- Files changed:
  - `local-backend/playerLauncher.js`
  - `local-backend/server.js`
  - `local-backend/README.md`
  - `src/customStremio/localBackendClient.js`
  - `src/customStremio/components/TitleDownloadsPanel.js`
  - `src/customStremio/components/TitleDownloadsPanel.less`
  - `src/routes/MetaDetails/MetaDetails.js`
  - `docs/CUSTOM_STREMIO_BACKEND_API.md`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- Player configuration:
  - This original environment-only setup was superseded by the persistent in-app selector in Milestone 9C.
  - No installation-directory scanning or guessed executable paths are used.
  - Current development path: `C:\Program Files\MPC-HC\mpc-hc64.exe`.
- Playback safety:
  - `POST /play` accepts a stored `downloadId` only and never accepts an arbitrary caller-provided local path.
  - Only completed records can be played.
  - The configured player and downloaded media path must both exist as regular files.
  - MPC-HC is launched directly with the media path as one argument and without a shell.
- Panel behavior:
  - Completed records expose a primary `Play` action alongside `Remove record`.
  - Playback uses the same per-record action lock and inline error treatment as cancel/remove.
  - The button shows `Opening...` while the backend launch request is pending.
- Deferred behavior:
  - Stream-row `Downloaded` controls are unchanged in this pass.
  - Open folder, persistent records, watched integration, and debrid availability remain deferred.

## Development Environment Cleanup: Portable Local HTTPS

- `webpack.config.js` remains a tracked project file and no longer has unrelated whole-file formatting churn.
- The development server uses the ignored `localhost+2-key.pem` and `localhost+2.pem` trusted certificate pair when both files are available.
- Fresh clones without the local certificate pair fall back to webpack-dev-server's generated HTTPS certificate instead of failing to start.
- The certificate and private-key files remain ignored and must not be committed.
- Removed the ineffective `webpack.config.js` entry from `.gitignore`; tracked build configuration should stay versioned.

## Milestone 6A.3 Findings: Download Record Controls

- Files changed:
  - `src/customStremio/components/TitleDownloadsPanel.js`
  - `src/customStremio/components/TitleDownloadsPanel.less`
  - `src/routes/MetaDetails/MetaDetails.js`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- Record controls:
  - Active `queued`, `downloading`, and `paused` records expose a `Cancel` action.
  - Terminal `completed`, `failed`, and `canceled` records expose a `Remove record` action.
  - Removing a record only removes it from the backend's in-memory list; downloaded files remain on disk.
- Interaction behavior:
  - Actions use the existing local backend cancel/delete endpoints and keep the current list rendered while requests run.
  - Each record gets its own `Canceling...` or `Removing...` busy state so unrelated records remain interactive.
  - Action failures appear inline on the affected record without replacing the downloads panel or interrupting polling.
  - Successful actions update the shared record snapshot immediately and then perform a silent refresh so the panel and stream-row button states remain synchronized.
- Deferred behavior:
  - No playback, open-folder, persistence, pause/resume, file deletion, or debrid availability behavior was added in this milestone.

## Milestone 6A.2 Findings: Smooth Download Polling UI

- Files changed:
  - `src/customStremio/components/TitleDownloadsPanel.js`
  - `src/customStremio/components/TitleDownloadsPanel.less`
  - `src/routes/MetaDetails/MetaDetails.js`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- Polling behavior:
  - Title download polling no longer clears or reloads the panel on each refresh.
  - The full loading state is now reserved for the initial load when no records have been shown yet.
  - Background polling keeps the existing records rendered and updates status/progress in place.
- Offline/error behavior:
  - If the backend becomes unavailable after records are already visible, the panel keeps the last visible records and shows a small inline error note instead of replacing the whole panel.
  - A subtle `Refreshing...` indicator can appear during background refreshes without flashing the list.

## Milestone 6A.1 Findings: Series Folder Naming and Polling Fix

- Files changed:
  - `src/customStremio/downloadPayload.js`
  - `src/customStremio/components/TitleDownloadsPanel.js`
  - `src/routes/MetaDetails/MetaDetails.js`
  - `src/routes/MetaDetails/StreamsList/StreamsList.js`
  - `local-backend/fileUtils.js`
  - `local-backend/server.js`
  - `docs/CUSTOM_STREMIO_BACKEND_API.md`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- Metadata change:
  - Added `parentTitle` to the download payload and backend record shape.
  - For movies it carries the movie title.
  - For series it carries the parent show title, while `videoTitle` remains the episode title.
- Folder naming fix:
  - Movie downloads now use the parent/movie title for the top-level folder and file base name.
  - Series downloads now use the show title for the top-level folder, keep `Season 01` style season folders, and keep `S01E01 - Episode Title.ext` style file names.
- Polling change:
  - Title-level download records are now loaded and polled from `MetaDetails` so both the downloads panel and stream-row button states use the same backend snapshot.
  - Polling runs only while a title has active `queued`, `downloading`, or `paused` records.
  - Polling stops on unmount and after backend errors to avoid unnecessary request spam.
- Button state result:
  - Stream-row buttons should now move from `Downloading` to `Downloaded` after backend completion because the shared records refresh while active downloads exist.

## Milestone 6A Findings: Real Backend File Downloading

- Files changed:
  - `local-backend/server.js`
  - `local-backend/downloadManager.js`
  - `local-backend/fileUtils.js`
  - `local-backend/README.md`
  - `docs/CUSTOM_STREMIO_BACKEND_API.md`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- Current backend behavior:
  - The local backend now performs real direct `http`/`https` file downloads in the background after `POST /downloads`.
  - The record is returned immediately as `queued`, then updates in memory through `downloading`, `completed`, `failed`, or `canceled`.
  - Duplicate prevention remains backend-side and unchanged.
- Progress fields:
  - `bytesDownloaded`
  - `bytesTotal`
  - `progress`
  - `speedBytesPerSecond`
  - `etaSeconds`
  - `completedAt`
  - `localPath`
- Default download folder:
  - `%USERPROFILE%\Downloads\Stremio Downloads`
  - Development override: `CUSTOM_STREMIO_DOWNLOAD_DIR`
- Current limitations:
  - direct-file downloads only for `http` and `https`
  - pause/resume are still not implemented and now return honest `501` responses
  - partial files may remain after cancel or failure
  - records and active downloads are still in-memory only

## Milestone 5G Findings: Record-Aware Download Button State

- Files changed:
  - `src/customStremio/downloadRecordMatching.js`
  - `src/routes/MetaDetails/StreamsList/StreamsList.js`
  - `src/routes/MetaDetails/StreamsList/Stream/Stream.js`
  - `src/routes/MetaDetails/StreamsList/Stream/styles.less`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- Matching helper:
  - Added `src/customStremio/downloadRecordMatching.js` to keep frontend record matching aligned with backend duplicate logic.
  - It exposes:
    - `getPayloadSourceUrl(payload)`
    - `getRecordSourceUrl(record)`
    - `isActiveDownloadRecord(record)`
    - `doesRecordMatchPayload(record, payload)`
    - `findMatchingDownloadRecord(records, payload)`
- Button states:
  - `Download`
  - `Adding...`
  - `Queued`
  - `Downloading`
  - `Paused`
  - `Downloaded`
- Current behavior:
  - `StreamsList` now loads current backend records for the active `metaId` and computes a matching record for each stream payload.
  - Matching mirrors the backend duplicate rule:
    - source URL priority is `downloadUrl -> streamingUrl -> streamUrl -> externalUrl`
    - active statuses are `queued`, `downloading`, `paused`, and `completed`
    - matching uses `metaId + videoId + sourceUrl` when `videoId` exists
    - otherwise matching falls back to `metaId + type + sourceUrl`
  - Stream buttons with an active matching record now render a stateful label and avoid sending another create request from the button click.
  - New create requests temporarily show `Adding...` until the backend responds, then settle into the matched backend status.
- Deferred behavior:
  - Progress visuals, cancel controls, and play-open actions for completed downloads are still deferred until real backend downloading exists.
  - This milestone only reduces duplicate-click confusion and makes the button state reflect known backend records.

## Milestone 5F Findings: Frontend Duplicate Download Status

- Files changed:
  - `src/routes/MetaDetails/StreamsList/StreamsList.js`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- Current behavior:
  - The frontend now checks `record.duplicate` after `createDownload(payload)` returns.
  - New backend records log `customStremio.downloadCreated`.
  - Duplicate backend responses log `customStremio.downloadDuplicate`.
  - Existing backend errors still log `customStremio.downloadCreateError`.
- Visible status message:
  - Added a temporary user-visible status message in `StreamsList` as a fixed top-center toast/pill overlay.
  - Messages are:
    - `Download queued.`
    - `Already added.`
    - `Download backend unavailable.`
  - The message auto-clears after a few seconds and now animates in/out without depending on the stream sidebar width.
- Refresh behavior:
  - The title downloads panel still refreshes after both new and duplicate backend responses.

## Milestone 5E Findings: Backend Duplicate Download Prevention

- Files changed:
  - `local-backend/server.js`
  - `local-backend/README.md`
  - `docs/CUSTOM_STREMIO_BACKEND_API.md`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- Duplicate matching rule:
  - active duplicates are matched backend-side using `metaId + videoId + sourceUrl`
  - when `videoId` is missing, matching falls back to `metaId + type + sourceUrl`
  - only statuses `queued`, `downloading`, `paused`, and `completed` block a new create
  - `canceled`, `failed`, and `deleted` records do not block a new create
- Current behavior:
  - duplicate `POST /downloads` requests now return the existing record with HTTP `200` and `duplicate: true`
  - new records still return a created record with `duplicate: false`
- Limitations:
  - duplicate prevention is still in-memory only
  - backend restarts clear the duplicate history
  - no real file downloading yet

## Milestone 7B Findings: Resizable Stream Sidebar

- Files changed:
  - `src/routes/MetaDetails/MetaDetails.js`
  - `src/routes/MetaDetails/styles.less`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- Current behavior:
  - The per-video stream sidebar no longer uses a fixed desktop width only.
  - A drag handle now appears on the left edge of the stream sidebar on desktop.
  - Dragging the handle resizes the sidebar width within bounded min/max values so long stream titles and controls have more room.
  - The selected width is persisted in local storage using `customStremio.streamsSidebarWidth`.
- Limits:
  - Desktop-only interaction
  - Mobile layout keeps the existing stacked behavior and disables the resize handle
- Safety:
  - Stream playback behavior, preferred-addon sorting, and the download panel flow are unchanged.

## Milestone 7A Findings: Title Downloads Panel

- Files changed:
  - `src/customStremio/components/TitleDownloadsPanel.js`
  - `src/customStremio/components/TitleDownloadsPanel.less`
  - `src/routes/MetaDetails/StreamsList/StreamsList.js`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- Panel behavior:
  - Adds a compact title-level downloads panel on the per-video stream page when `metaId` is available.
  - The panel calls `listDownloads(metaId)` on mount and whenever `metaId` changes.
  - It shows loading, offline/error, empty, and populated states.
  - It includes a manual `Refresh` button.
  - It displays each record's title, addon name, stream name, status, progress, local path when present, and created timestamp when present.
- Backend requirements:
  - The local backend must be running at `http://127.0.0.1:5577` for the panel to load records.
- Auto-refresh:
  - After a successful `createDownload(payload)` call from the existing Download button, `StreamsList.js` increments a local refresh key so the panel reloads automatically.
- Layout adjustment:
  - The title downloads panel was revised again so it now renders below `Summary` inside `MetaPreview`, above the trailer/library/share controls.
  - Panel visibility no longer depends on the extra middle spacing column or browser zoom level.
- Limitations:
  - Display-only prototype UI
  - No pause/resume/cancel controls yet
  - No global downloads page yet
  - Backend records are still in-memory only, so they disappear when the backend restarts

## Milestone 5D Findings: Download Button Backend Call

- Files changed:
  - `src/routes/MetaDetails/StreamsList/StreamsList.js`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- Current behavior:
  - The existing Download button still logs `customStremio.downloadPlaceholder`.
  - After logging the placeholder payload, it now calls the local backend with `createDownload(payload)`.
  - On success it logs `customStremio.downloadCreated` with the created queued backend record.
  - On failure it logs `customStremio.downloadCreateError` with a useful message, status, and backend error when available.
- Runtime requirements:
  - The local backend must be running at `http://127.0.0.1:5577` for backend record creation to succeed.
- Error behavior:
  - If the backend is offline or returns an error, the UI does not crash.
  - The placeholder payload log still appears even when backend creation fails.
- Current limitations:
  - No real downloading yet
  - No download progress panel yet
  - No duplicate-click protection yet; rapid repeated clicks can create multiple queued records until a later milestone addresses it

## Milestone 5C Findings: Frontend Local Backend Client

- Created utility file: `src/customStremio/localBackendClient.js`
- Exported functions:
  - `getBackendHealth()`
  - `createDownload(payload)`
  - `listDownloads(metaId)`
  - `getDownload(id)`
  - `pauseDownload(id)`
  - `resumeDownload(id)`
  - `cancelDownload(id)`
  - `deleteDownload(id)`
- Shared helper:
  - `requestJson(path, options)`
- Behavior notes:
  - Uses the local backend base URL `http://127.0.0.1:5577`
  - Uses `fetch`
  - Sets JSON request headers automatically when sending a body
  - Parses JSON responses safely, including empty-body cases
  - Throws useful errors with HTTP status code and backend error message when available
  - Validates missing payloads and missing download ids before making requests
  - No UI behavior changed yet; the utility is not wired into the Download button in this milestone

## Milestone 5B Findings: Local Backend Skeleton

- Files created:
  - `local-backend/package.json`
  - `local-backend/server.js`
  - `local-backend/README.md`
- Endpoints implemented:
  - `GET /health`
  - `POST /downloads`
  - `GET /downloads`
  - `GET /downloads/:id`
  - `POST /downloads/:id/pause`
  - `POST /downloads/:id/resume`
  - `POST /downloads/:id/cancel`
  - `DELETE /downloads/:id`
- Current behavior:
  - Binds to `127.0.0.1:5577`
  - Stores download records in memory only
  - Uses documented URL priority `downloadUrl -> streamingUrl -> streamUrl -> externalUrl`
  - Returns `400` when no usable URL is present
  - Does not perform real downloads yet
  - Does not persist data yet
  - Does not launch MPC-HC yet
- How to run:
  - `cd local-backend`
  - `npm install`
  - `npm start`

## Milestone 5A Findings: Backend API Contract

- Added backend API contract document: [CUSTOM_STREMIO_BACKEND_API.md](C:/Users/zuse2/Documents/GitHub/stremio-web/docs/CUSTOM_STREMIO_BACKEND_API.md)
- The contract uses the current `buildDownloadPayload(input)` frontend output as the `POST /downloads` request shape.
- The contract defines:
  - local development base URL `http://127.0.0.1:5577`
  - download record fields and backend-generated fields
  - URL selection priority for backend downloads
  - placeholder control endpoints for download lifecycle and playback
  - Windows-oriented file organization rules
  - local-only security assumptions
- This separates backend contract planning from backend implementation so future agents can build the local service against a stable request/response shape first.

## Milestone 4B Findings: Download Payload Utility

- Files changed:
  - `src/customStremio/downloadPayload.js`
  - `src/routes/MetaDetails/StreamsList/StreamsList.js`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- New custom utility:
  - `src/customStremio/downloadPayload.js`
  - exports `buildDownloadPayload(input)`
- Why custom code is being isolated:
  - The placeholder download payload shape is custom project logic, not core Stremio behavior.
  - Moving it into a dedicated `customStremio` utility keeps `StreamsList.js` smaller and makes the future backend request mapping easier to evolve in one place.
  - The utility is defensive and normalizes missing fields to `null` instead of relying on UI components to guard every nested property access.
- Current behavior after extraction:
  - The visible `Download` button in each stream item still appears unchanged.
  - Clicking `Download` still logs the same `customStremio.downloadPlaceholder` object shape.
  - Main stream playback/open behavior is unchanged.
  - Preferred-addon sorting and manual addon filtering are unchanged.
- How to test behavior stayed the same:
  - Open a per-video stream page and confirm the `Download` action still appears on stream items.
  - Click the main body of a stream item and confirm playback/open behavior still works.
  - Click `Download` and confirm a `customStremio.downloadPlaceholder` payload still appears in the browser console.
  - Compare the logged fields against Milestone 4A:
    - `metaId`
    - `type`
    - `videoId`
    - `videoTitle`
    - `season`
    - `episode`
    - `videoReleased`
    - `addonName`
    - `streamName`
    - `streamDescription`
    - `streamUrl`
    - `externalUrl`
    - `downloadUrl`
    - `fileName`
    - `streamingUrl`
  - Confirm preferred-addon sorting still works in the `All addons` view.

## Milestone 4A Findings: Placeholder Download Button

- Files changed:
  - `src/routes/MetaDetails/MetaDetails.js`
  - `src/routes/MetaDetails/StreamsList/StreamsList.js`
  - `src/routes/MetaDetails/StreamsList/Stream/Stream.js`
  - `src/routes/MetaDetails/StreamsList/Stream/styles.less`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- Implementation summary:
  - Added a minimal `metaId` prop pass-through from `MetaDetails.js` into `StreamsList` so the placeholder log can include the selected title id.
  - Added a `console.debug('customStremio.downloadPlaceholder', payload)` placeholder callback in `StreamsList.js`.
  - Added a visible secondary `Download` action inside each rendered stream item in `Stream.js`.
  - The Download action prevents default click behavior and stops propagation so it does not trigger normal stream playback.
  - Existing main stream click/play behavior and existing context-menu copy/open actions are preserved.
- Data logged from the current UI layer:
  - `metaId`
  - `type`
  - `videoId`
  - `videoTitle`
  - `season`
  - `episode`
  - `videoReleased`
  - `addonName`
  - `streamName`
  - `streamDescription`
  - `streamUrl`
  - `externalUrl`
  - `downloadUrl`
  - `fileName`
  - `streamingUrl`
- Missing or limited data:
  - No backend download identifier or backend request schema exists yet.
  - The placeholder log is limited to fields currently visible in the UI/model layer.
  - Some streams may not provide `streamUrl`, `externalUrl`, `downloadUrl`, `fileName`, or `streamingUrl`; these can be `null`.
- How to test:
  - Open a title and navigate to a per-video stream page.
  - Confirm each stream item shows a `Download` action.
  - Click the main stream item and confirm playback/open behavior still works as before.
  - Click `Download` and confirm playback does not start and a structured `console.debug` payload appears.
  - Confirm the payload includes the selected title/video/addon/stream fields listed above.
  - Confirm streams missing download-like URLs still log safely without crashing.
  - Confirm preferred-addon ordering and manual addon filtering still behave as before.

## Milestone 3A Findings: Configurable Preferred Addon Sorting

- Files changed:
  - `src/routes/MetaDetails/StreamsList/StreamsList.js`
  - `docs/CUSTOM_STREMIO_PROJECT.md`
- Local storage key:
  - `customStremio.preferredAddon`
- Implementation summary:
  - Added local `preferredAddon` state in `StreamsList.js`, initialized safely from `localStorage` without assuming `window` exists.
  - Added `normalizeAddonName(value)` to compare addon names case-insensitively and safely.
  - Added `isPreferredAddonStream(stream)` to detect whether a rendered stream belongs to the stored preferred addon.
  - Added a second `MultiselectMenu` control near the existing addon filter UI with the label text shown as `Preferred addon: ...`.
  - Adjusted `src/routes/MetaDetails/StreamsList/styles.less` so the stream-page header row can wrap and give the episode title plus dropdown controls more usable width on long titles.
  - The preferred-addon picker stores the addon display name, not the transport URL.
  - Existing `filteredStreams` logic remains intact; the new `orderedFilteredStreams` step only reorders the already filtered results.
  - Reordering only happens when:
    - the current addon filter is `All addons`
    - a preferred addon is selected
  - Manual addon filtering still uses the existing addon filter and bypasses the preferred ordering step.
- Sorting behavior:
  - Preferred addon streams move to the front.
  - Non-preferred streams remain visible afterward.
  - Relative order is preserved inside both groups.
  - If the preferred addon is not available for the current title or episode, the order stays unchanged.
- How to test:
  - Open a title with multiple stream addons.
  - Open an episode or stream page where `StreamsList` is shown.
  - In the existing addon filter, leave the view on `All addons`.
  - Use the new preferred-addon picker to choose one of the available addon names.
  - Refresh the page and confirm the preferred choice persists.
  - Confirm that streams from the chosen addon appear first in the `All addons` view.
  - Switch the existing addon filter to one specific addon and confirm only that addon’s streams appear, unchanged from prior behavior.
  - Set the preferred addon back to `No preference` and confirm the original order is restored.

## Milestone 3A.1 Findings: Persistent Stream Addon Filter

- The original Stremio addon filter now remembers its last specific-addon selection in browser local storage independently of the custom preferred-addon setting.
- The stored value remains the addon transport URL, matching the existing grouping/filter key without changing addon ordering or stream behavior.
- When the remembered addon is present on a later movie or episode, that addon is selected automatically. When it is absent, the page temporarily displays **All addons** instead of an empty list while retaining the remembered choice for titles where it is available again.
- Selecting **All addons** clears the stored override and restores the original default behavior.
- Storage access is guarded so private/incognito restrictions cannot break the stream page; the current in-memory selection still works.

## Milestone 2 Findings: Stream and Title Data Flow

### 1. Title page to episode/video stream page

- The title page route is the `metadetails` route without a `videoId`, matching `/metadetails/:type/:id`.
- The episode/video stream page is the same `metadetails` route with a `videoId`, matching `/metadetails/:type/:id/:videoId`.
- `useMetaDetails.js` builds the `MetaDetails` model request with:
  - `metaPath` from `urlParams.type` and `urlParams.id`
  - `streamPath` from `urlParams.videoId` when present
- In `Video.js`, clicking a video uses `deepLinks.player` if present, otherwise `deepLinks.metaDetailsStreams`, so the UI navigates from a title-level video entry into the per-video stream page.
- In `MetaDetails.js`, the component switch is controlled by `streamPath !== null`:
  - `streamPath !== null` renders `StreamsList`
  - `streamPath === null` and `metaPath !== null` renders `VideosList`

### 2. Where streams are received in the UI

- The stream list arrives in the UI as `metaDetails.streams` from `useMetaDetails(urlParams)`.
- `MetaDetails.js` passes that value directly into `StreamsList` as the `streams` prop.
- The visible model type in `src/core/types/models/MetaDetails.d.ts` is:
  - `streams: { addon: Addon, content: Loadable<Stream[]> }[]`
- `StreamsList.js` only uses entries where `streams.content.type === 'Ready'`.
- The visible stream fields from `StreamsList.js`, `Stream.js`, and `src/core/types/Stream.d.ts` are:
  - top-level model wrapper:
    - `addon.transportUrl`
    - `addon.manifest.name`
    - `content.type`
    - `content.content` as the actual stream array
  - per stream object:
    - `name`
    - `description`
    - `thumbnail`
    - `progress`
    - `deepLinks.player`
    - `deepLinks.externalPlayer.download`
    - `deepLinks.externalPlayer.magnet`
    - `deepLinks.externalPlayer.streaming`
    - `deepLinks.externalPlayer.playlist`
    - `deepLinks.externalPlayer.fileName`
    - `deepLinks.externalPlayer.web`
    - `deepLinks.externalPlayer.openPlayer.ios`
    - `deepLinks.externalPlayer.openPlayer.android`
    - `deepLinks.externalPlayer.openPlayer.windows`
    - `deepLinks.externalPlayer.openPlayer.macos`
    - `deepLinks.externalPlayer.openPlayer.linux`
    - `ytId`
    - `infoHash`
    - `fileIdx`
    - `url`
    - `externalUrl`
- `StreamsList.js` also adds UI-only derived fields before rendering:
  - `addonName`
  - `onClick`

### 3. Current grouping, filtering, and rendered order

- Grouping by addon happens in `StreamsList.js` inside the `streamsByAddon` `useMemo`.
- The exact grouping logic is the `props.streams.filter(...).reduce(...)` block keyed by `streams.addon.transportUrl`.
- Addon filtering happens in the `filteredStreams` `useMemo`.
  - If `selectedAddon === ALL_ADDONS_KEY`, it returns every addon group.
  - Otherwise it returns only `streamsByAddon[selectedAddon].streams`.
- The final flattened rendered list is also created in `filteredStreams`:
  - `Object.values(streamsByAddon).map(({ streams }) => streams).flat(1)`
- The rendered stream items then come from `filteredStreams.map(...)` in the JSX and are passed into `Stream`.
- There is no explicit stream sort beyond the current object insertion order created while reducing `props.streams`.

### 4. Safest preferred-addon sorting insertion point

- Safest insertion point: `src/routes/MetaDetails/StreamsList/StreamsList.js`, inside or immediately after the `filteredStreams` `useMemo`.
- Safer alternative in the same file: normalize addon order in `streamsByAddon` or create a new `orderedStreams` `useMemo` right before render.
- This is safer than editing core/model code because:
  - the current stream data is already fully available in the UI layer
  - the change is presentation ordering only
  - it avoids changing `useModelState`, the `MetaDetails` model contract, or addon/backend loading behavior
  - it preserves all streams while only reordering them
- Future target behavior should be implemented here as: preferred addon streams first, all remaining streams still shown afterward.

### 5. Watched and unwatched handling

- Movie/title watched state is handled in `MetaDetails.js` by `toggleWatched`, which dispatches:
  - `action: 'MetaDetails'`
  - `args.action: 'MarkAsWatched'`
- Episode watched state is handled in `VideosList.js` by `onMarkVideoAsWatched`, which dispatches:
  - `action: 'MetaDetails'`
  - `args.action: 'MarkVideoAsWatched'`
- Season-level watched state is handled in `VideosList.js` by `onMarkSeasonAsWatched`, which dispatches:
  - `action: 'MetaDetails'`
  - `args.action: 'MarkSeasonAsWatched'`
- `Stream.js` also marks the current video as watched on open when `profile.settings.playerType !== null`, via its own `markVideoAsWatched` callback dispatching `MarkVideoAsWatched`.

### 6. Information available when rendering one stream item

- `Stream.js` receives these props directly:
  - `videoId`
  - `videoReleased`
  - `addonName`
  - `name`
  - `description`
  - `thumbnail`
  - `progress`
  - `deepLinks`
  - `onClick`
- `StreamsList.js` currently passes `video?.id` and `video?.released`, but does not pass meta id, season, episode, or title into `Stream`.
- Data already available in `StreamsList.js` or its parent that would matter later for a Download button:
  - available now in `MetaDetails.js` or `StreamsList.js`:
    - video id: yes
    - video released date: yes
    - video title: yes, via `video.title`
    - season/episode: yes, via `video.season` and `video.episode`
    - addon/source name: yes, via `addon.manifest.name`
    - addon/source transport URL: yes, via `addon.transportUrl`
    - stream playback/download URLs: yes, via `deepLinks.externalPlayer.*` and `deepLinks.player`
  - not currently passed into `Stream.js`:
    - meta id
    - video title
    - season
    - episode
- This means a future Download button could likely be added without touching core, but `Stream.js` would need a few more props from `StreamsList.js` or a higher-level parent.

### 7. Missing or differently named files

- No expected source files were missing.
- One useful detail is naming: the route transition into streams is driven by `video.deepLinks.metaDetailsStreams` inside `src/components/Video/Video.js`, not from `VideosList.js` itself.

## Repo Findings

- `src/routes/MetaDetails/`, `StreamsList/`, `VideosList/`, `src/components/MetaPreview/`, `src/components/MainNavBars/`, `src/App/routerViewsConfig.js`, `src/common/routesRegexp.js`, and `src/routes/Settings/` all exist.
- `MetaDetails.js` switches between:
  - `VideosList` when a meta item is selected without a stream/video route segment
  - `StreamsList` when a `streamPath`/`videoId` is present
- `useMetaDetails.js` is a key data-flow point because it loads both meta and stream context from the model layer.
- `StreamsList.js` is the most likely first insertion point for future preferred-addon sorting/filtering because it already organizes ready streams by addon and determines the rendered stream order.
- `Stream.js` already exposes `deepLinks.externalPlayer.download`, `magnet`, `streaming`, and platform-specific open-player links, which is relevant later for download/MPC-HC planning.
- `VideosList.js` is the title/episode selection layer before stream selection.
- `Settings.tsx` exists as a likely future home for custom user-facing settings if addon preference or download behavior needs configuration.

## Verification

- `docs/CUSTOM_STREMIO_PROJECT.md` exists.
- The file contains all required sections.
- Milestones 1 and 2 are completed.
- Milestone 3 is now in progress through `Milestone 3A`.
- Milestone 4 is now in progress through `Milestone 4A`.

## Assumptions

- No feature implementation is done in this step.
- The tracker should describe current architecture truthfully without overcommitting to backend details.
- `docs/` is expected to be created as a new directory because it is currently missing.
