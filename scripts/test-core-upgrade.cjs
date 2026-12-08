// Distributed old -> new Core storage check. Only synthetic, workspace-local data is used.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const qa = path.join(root, '.core-build', 'core-upgrade');
const fixture = path.join(qa, 'storage.json');
const run = async () => {
    const mode = process.argv[2];
    if (!mode) {
        fs.mkdirSync(qa, { recursive: true });
        execFileSync('tar', ['-xf', path.join(root, 'vendor/stremio-stremio-core-web-0.58.0-custom.1.tgz'), '-C', qa], { windowsHide: true });
        for (const step of ['old', 'new']) execFileSync(process.execPath, [__filename, step], { cwd: root, stdio: 'inherit', windowsHide: true });
        return;
    }
    assert(['old', 'new'].includes(mode));
    global.self = globalThis;
    global.WorkerGlobalScope = class { static [Symbol.hasInstance](value) { return value === globalThis; } };
    self.app_version = mode === 'old' ? '5.0.0-beta.37' : '6.2.0';
    self.location = { href: 'http://localhost/worker.js' };
    self.get_location_hash = async () => '#/';
    const storage = new Map(mode === 'new' ? JSON.parse(fs.readFileSync(fixture, 'utf8')) : []);
    self.local_storage_get_item = async (key) => storage.get(key) ?? null;
    self.local_storage_set_item = async (key, value) => { storage.set(key, value); };
    self.local_storage_remove_item = async (key) => { storage.delete(key); };
    global.fetch = async () => new Response('{}', { headers: { 'Content-Type': 'application/json' } });
    const directory = mode === 'old' ? path.join(qa, 'package') : path.dirname(require.resolve('@stremio/stremio-core-web/package.json'));
    const core = require(path.join(directory, 'stremio_core_web.js'));
    core.initSync({ module: fs.readFileSync(path.join(directory, 'stremio_core_web_bg.wasm')) });
    await core.initialize_runtime(() => undefined);
    const waitFor = async (predicate) => {
        for (let i = 0; i < 200; i++) {
            if (predicate()) return;
            await new Promise((resolve) => setTimeout(resolve, 10));
        }
        throw new Error('Core storage fixture timed out');
    };
    if (mode === 'old') {
        core.dispatch({ action: 'Ctx', args: { action: 'ExternalPlaybackProgressChanged', args: {
            meta_item: { id: 'qa-upgrade-movie', type: 'movie', name: 'Upgrade fixture' },
            video_id: 'qa-upgrade-movie', time: 400, duration: 1000, observed_at: new Date().toISOString()
        } } }, undefined, '#/downloads');
        await waitFor(() => [...storage.values()].some((value) => value.includes('qa-upgrade-movie')));
        fs.writeFileSync(fixture, JSON.stringify([...storage]));
    } else {
        const item = core.get_state('continue_watching_preview').items.find((item) => item._id === 'qa-upgrade-movie');
        assert(item, 'New Core retains the old library/history item');
        assert.equal(item.progress, 40);
        assert.equal(item.name, 'Upgrade fixture');
        process.stdout.write('PASS: Core 0.69.5 loads synthetic 0.58.0 storage and preserves Continue Watching progress.\n');
    }
};
run().then(() => process.exit(0)).catch((error) => { console.error(error); process.exit(1); });
