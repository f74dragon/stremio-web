const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const report = path.join(root, '.core-build/desktop-qa/runtime-result.json');
fs.rmSync(report, { force: true });
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
delete env.NODE_OPTIONS;
for (const mode of ['close', 'restart']) {
    const result = spawnSync(require('electron'), [path.join(__dirname, 'verify-desktop-runtime.cjs')], {
        cwd: root, env: { ...env, CUSTOM_STREMIO_TEST_QUIT_MODE: mode }, windowsHide: true, stdio: 'inherit', timeout: 90000
    });
    if (result.error) throw result.error;
    assert.equal(result.status, 0, 'Electron runtime check exits successfully');
    const checks = JSON.parse(fs.readFileSync(report, 'utf8'));
    assert.equal(checks.passed, true, checks.error || 'Desktop runtime acceptance');
    assert.equal(checks.ownedChildrenExited, true, 'Quit leaves no owned backend running');
    assert.equal(checks.healthAndResets, true);
    assert.equal(checks.sourceSize, true);
    assert.equal(checks.titleDownloadRoundTrip, true);
    assert.equal(checks.episodeSelection, true);
    assert.equal(checks.browserPlayback, true);
    assert.equal(checks.serviceRestart, true);
    assert.equal(mode === 'close' ? checks.quitOnClose : checks.appRelaunch, true);
    fs.copyFileSync(report, report.replace('runtime-result.json', `runtime-result-${mode}.json`));
}
process.stdout.write('Desktop runtime passed: Core/WASM, sandbox, authenticated downloads, health/resets, narrow source sizes, tray/reopen, crash/retry, service restart, close-to-quit, app relaunch.\n');
