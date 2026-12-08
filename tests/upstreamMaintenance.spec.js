const { validateTag, check, plan } = require('../scripts/upstream-maintenance.cjs');
const release = (tag) => ({ ok: true, json: async () => ({ tag_name: tag, published_at: '2026-12-07', draft: false }) });
test('rejects missing, moving, option-like and malformed tags before network or Git', async () => {
    for (const tag of [undefined, 'development', '--upload-pack=x', 'v6.2.0;foo', '../v6.2.0']) expect(() => validateTag(tag)).toThrow();
    const git = jest.fn(), fetcher = jest.fn();
    await expect(plan('development', { git, fetcher })).rejects.toThrow();
    expect(git).not.toHaveBeenCalled();
    expect(fetcher).not.toHaveBeenCalled();
});
test('checks no-update/new-release without authentication or mutations', async () => {
    expect((await check(async () => release('v6.2.0'))).updateAvailable).toBe(false);
    expect((await check(async () => release('v6.3.0'))).updateAvailable).toBe(true);
    expect((await check(async () => release('v6.1.0'))).updateAvailable).toBe(false);
});
test('explains offline and rate-limited lookups', async () => {
    await expect(check(async () => { throw new Error('private detail'); })).rejects.toThrow('nothing was changed');
    await expect(check(async () => ({ ok: false, status: 429 }))).rejects.toThrow('rate limited');
});
test('inspection preserves a dirty checkout and only fetches a scoped official ref', async () => {
    const git = jest.fn((...args) => {
        if (args[0] === 'symbolic-ref') return 'codex/test';
        if (args[0] === 'status') return ' M user-file';
        if (args[0] === 'diff') return 'package.json\nsrc/customStremio/example.js';
        if (args[0] === 'show') return JSON.stringify({ dependencies: { '@stremio/stremio-core-web': '0.69.5' } });
        if (args[0] === 'rev-list') return '1\t2';
        return 'a'.repeat(40);
    });
    const report = await plan('v6.2.0', { git, fetcher: async () => release('v6.2.0') });
    expect(report.dirtyWorktree).toBe(true);
    expect(report.overlap).toHaveLength(2);
    expect(git).toHaveBeenCalledWith('fetch', '--no-tags', 'https://github.com/Stremio/stremio-web.git', 'refs/tags/v6.2.0:refs/remotes/upstream/inspection/v6.2.0');
    expect(git.mock.calls.every(([command]) => !['checkout', 'merge', 'reset', 'add', 'commit', 'push'].includes(command))).toBe(true);
});
