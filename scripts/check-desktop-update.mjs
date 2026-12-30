import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const browser = new EventTarget();
function load(path, imports) {
    const { outputText } = ts.transpileModule(readFileSync(path, 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    });
    const exports = {};
    new Function('exports', 'require', 'window', 'console', outputText)(
        exports, (name) => imports[name] ?? require(name), browser, { error() {}, warn() {} },
    );
    return exports;
}

const { NextRequest } = require('next/server');
const req = new NextRequest('https://cronos.test/api/update');
let manifest;
const { GET } = load('src/app/api/update/route.api.ts', {
    '@/lib/githubRelease': { fetchUpdaterManifest: async () => {
        if (manifest instanceof Error) throw manifest;
        return manifest;
    } },
});
const platform = { url: 'https://github.com/example/releases/download/v2.0.0/CRONOS_x64-setup.exe', signature: 'signed' };
const valid = { version: '2.0.0', notes_en: 'Notes', platforms: { 'windows-x86_64': platform } };
for (manifest of [
    null, new Error('unavailable'), { ...valid, version: '' }, { ...valid, platforms: {} },
    { ...valid, platforms: { 'windows-x86_64': { ...platform, signature: '' } } },
    { ...valid, platforms: { 'windows-x86_64': { ...platform, url: '' } } },
]) {
    const response = await GET(req);
    assert.equal(response.status, 503, 'A feed failure must allow the fallback endpoint');
    assert.equal(response.headers.get('cache-control'), 'no-store');
}
manifest = valid;
const feed = await GET(req);
assert.equal(feed.status, 200);
assert.deepEqual(await feed.json(), {
    ...valid, platforms: { 'windows-x86_64': { ...platform, url: 'https://cronos.test/api/download/CRONOS_x64-setup.exe' } },
});

let desktop = true;
let checks = 0;
let result = { currentVersion: '1.0.0', version: valid.version };
const { checkForUpdate, UPDATE_FOUND_EVENT } = load('src/lib/updater.ts', {
    '@/lib/platform': { isDesktopShell: () => desktop },
    '@tauri-apps/plugin-updater': { check: async () => {
        checks++;
        if (result instanceof Error) throw result;
        return result;
    } },
});
const notices = [];
browser.addEventListener(UPDATE_FOUND_EVENT, (event) => notices.push(event.detail));
const concurrent = await Promise.all([checkForUpdate(), checkForUpdate({ manual: true })]);
assert.equal(checks, 1);
assert.deepEqual(concurrent.map((r) => r.status), ['available', 'available']);
assert.deepEqual(notices, [{ update: result, manual: true }]);
result = new Error('plugin: release not found');
assert.equal((await checkForUpdate()).status, 'error');
result = null;
assert.equal((await checkForUpdate()).status, 'latest');
desktop = false;
assert.equal((await checkForUpdate()).status, 'unsupported');
assert.equal(checks, 3);
assert.equal(notices.length, 1);
console.log('Desktop updater feed, failures, combined checks and version notices verified.');
