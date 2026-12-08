# Pinned upstream media assets

The v6.2.0 video package depends on non-registry subtitle/HLS assets. These exact
upstream archives are local pnpm overrides so pnpm 11's transitive-source checks
remain enabled. No global source or lifecycle-script bypass is used.

| Archive | Official source | SHA-256 |
| --- | --- | --- |
| `hls.js-1.5.4-patch2.tgz` | [Stremio hls.js release](https://github.com/Stremio/hls.js/releases/download/v1.5.4-patch2/hls.js-1.5.4-patch2.tgz) | `534f287dc536ab10f6b708448f03bd6086442cf68f63b32572e2d59e5091e049` |
| `stremio-libass-wasm-4.2.7.tgz` | [Stremio subtitle renderer](https://github.com/Stremio/JavascriptSubtitlesOctopus/releases/download/v4.2.7/stremio-libass-wasm-4.2.7.tgz) | `6fe90e40586f7f0fc0c8421cb9c6d2c4c9a086fc787a3ea5286fcf5fe25bc0f1` |
| `vtt.js-84d33d1.tgz` | [Pinned upstream WebVTT source](https://github.com/jaruba/vtt.js/tree/84d33d157848407d790d78423dacc41a096294f0) | `4cab2df83ded7b458e11a37aeddb176fb2e34fb6d6b7c0f2f368ac9abb73cb19` |

HLS and libass archive SHA-512 values were checked against the official v6.2.0
lockfile. WebVTT is the exact commit named by that lockfile. Archives retain
their upstream licenses; copies are included in the packaged app's `licenses/`.
WebVTT ships its parser in `lib/` and requires no install build. Only Electron's
reviewed lifecycle build is enabled. See `core-patches/README.md` for our Core
archive's separate pinned source and build recipe.
