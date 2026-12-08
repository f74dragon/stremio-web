const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const baseline = require('../desktop/upstream-baseline.json');
const repository = 'Stremio/stremio-web';
const validateTag = (tag) => {
    if (typeof tag !== 'string' || !/^v\d+\.\d+\.\d+(?:-[a-zA-Z0-9]+(?:[.-][a-zA-Z0-9]+)*)?$/.test(tag) || tag.length > 80) {
        throw new Error('Specify a fixed official version tag, such as --tag v6.2.0.');
    }
    return tag;
};
const getRelease = async (tag, fetcher = fetch) => {
    const suffix = tag ? `tags/${encodeURIComponent(validateTag(tag))}` : 'latest';
    let response;
    try {
        response = await fetcher(`https://api.github.com/repos/${repository}/releases/${suffix}`, {
            headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'Custom-Stremio-upstream-check' },
            signal: AbortSignal.timeout(15000)
        });
    } catch {
        throw new Error('Could not reach official releases. Check your connection and try again; nothing was changed.');
    }
    if (!response.ok) throw new Error(`Official release lookup returned HTTP ${response.status}${[403, 429].includes(response.status) ? ' (possibly rate limited)' : ''}. Nothing was changed.`);
    const release = await response.json();
    validateTag(release.tag_name);
    if (release.draft || (tag && release.tag_name !== tag)) throw new Error('The response is not the requested published release.');
    return { tag: release.tag_name, publishedAt: release.published_at,
        changelog: `https://github.com/${repository}/releases/tag/${encodeURIComponent(release.tag_name)}` };
};
const check = async (fetcher) => {
    const latest = await getRelease(undefined, fetcher);
    const parts = (tag) => tag.slice(1).split('-')[0].split('.').map(Number);
    const currentParts = parts(baseline.tag), latestParts = parts(latest.tag);
    const changed = latestParts.findIndex((part, index) => part !== currentParts[index]);
    const newer = changed >= 0 ? latestParts[changed] > currentParts[changed] :
        baseline.tag.includes('-') && !latest.tag.includes('-');
    return { integrated: baseline.tag, integratedCommit: baseline.commit, latest,
        updateAvailable: newer, action: 'Review and plan a fixed release before integrating it.' };
};
const plan = async (tag, { fetcher, git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', windowsHide: true }).trim() } = {}) => {
    validateTag(tag);
    const release = await getRelease(tag, fetcher);
    const before = { head: git('rev-parse', 'HEAD'), branch: git('symbolic-ref', '--short', 'HEAD'), status: git('status', '--porcelain=v1') };
    const ref = `refs/remotes/upstream/inspection/${tag}`;
    git('fetch', '--no-tags', `https://github.com/${repository}.git`, `refs/tags/${tag}:${ref}`);
    const target = git('rev-parse', `${ref}^{commit}`);
    if (!/^[a-f0-9]{40}$/.test(target)) throw new Error('Unexpected target commit.');
    const mergeBase = git('merge-base', 'HEAD', target);
    const paths = (from, to) => git('diff', '--name-only', from, to).split('\n').filter(Boolean);
    const incoming = paths(mergeBase, target), local = new Set(paths(mergeBase, 'HEAD'));
    const dependency = JSON.parse(git('show', `${target}:package.json`));
    const overlap = incoming.filter((item) => local.has(item));
    const report = { schemaVersion: 1, baseline, release, current: before.head, target, mergeBase,
        dirtyWorktree: Boolean(before.status), counts: { aheadBehind: git('rev-list', '--left-right', '--count', `HEAD...${target}`), incomingPaths: incoming.length, overlapPaths: overlap.length },
        overlap, dependencies: dependency.dependencies,
        risks: { core: dependency.dependencies['@stremio/stremio-core-web'],
            routerOrShell: incoming.filter((item) => /^(src\/(router|core|common\/Platform)|webpack|package\.json|pnpm-lock)/.test(item)),
            customOverlap: overlap.filter((item) => /customStremio|Details|Downloads|desktop|local-backend/.test(item)) } };
    const after = { head: git('rev-parse', 'HEAD'), branch: git('symbolic-ref', '--short', 'HEAD'), status: git('status', '--porcelain=v1') };
    if (JSON.stringify(after) !== JSON.stringify(before)) throw new Error('Checkout state changed during inspection; review concurrent work before continuing.');
    return report;
};
const main = async () => {
    const args = process.argv.slice(2).filter((arg) => arg !== '--');
    if (args[0] === 'check' && args.length === 1) {
        process.stdout.write(`${JSON.stringify(await check(), null, 2)}\n`);
    } else if (args[0] === 'plan' && args[1] === '--tag' && args.length === 3) {
        const report = await plan(args[2]);
        const file = path.join(root, '.core-build', `upstream-${args[2]}-comparison.json`);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, `${JSON.stringify(report, null, 2)}\n`);
        process.stdout.write(`Comparison saved to ${file}. Checkout and index preserved. No merge or install performed.\n`);
    } else throw new Error('Use upstream:check or upstream:plan -- --tag <fixed-tag>.');
};
if (require.main === module) main().catch((error) => { process.stderr.write(`${error.message}\n`); process.exitCode = 1; });
module.exports = { validateTag, getRelease, check, plan };
