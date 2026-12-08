const { execFileSync } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const args = new Set(process.argv.slice(2).filter((arg) => arg !== '--'));
if ([...args].some((arg) => !['--core', '--native'].includes(arg))) throw new Error('Supported options: --core, --native');
const run = (script, params = [], env = {}) => execFileSync(process.execPath, [script, ...params], {
    cwd: root, stdio: 'inherit', windowsHide: true, env: { ...process.env, ...env }
});
run(require.resolve('jest/bin/jest'), ['--runInBand', '--cacheDirectory', '.core-build/jest-upstream']);
run(path.join(path.dirname(require.resolve('eslint/package.json')), 'bin/eslint.js'), ['src']);
run(require.resolve('typescript/bin/tsc'), ['--noEmit']);
run('scripts/smoke-custom-core.cjs');
run('scripts/test-core-upgrade.cjs');
run(require.resolve('webpack-cli/bin/cli.js'), ['--mode', 'production']);
run(require.resolve('webpack-cli/bin/cli.js'), ['--mode', 'production', '--env', 'desktop']);
run('scripts/verify-release-foundation.cjs');
if (args.has('--core')) execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'scripts/build-custom-core.ps1'], { cwd: root, stdio: 'inherit', windowsHide: true });
if (args.has('--native')) {
    run('scripts/build-desktop.cjs', ['--skip-ui']);
    run('scripts/test-desktop-runtime.cjs', [], { CUSTOM_STREMIO_TEST_APP_DIRECTORY: path.join(root, 'dist/windows-launcher/win-unpacked') });
}
// Installer registration checks are deliberately excluded: those belong in a disposable Windows environment.
