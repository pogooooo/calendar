import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const read = (path) => fs.readFileSync(path, 'utf8');
const { outputText } = ts.transpileModule(read('src/lib/androidTesting.ts'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});
const loaded = { exports: {} };
new Function('module', 'exports', outputText)(loaded, loaded.exports);
const { ANDROID_TEST_GROUP_URL, ANDROID_TEST_URL, ANDROID_STORE_URL } = loaded.exports;
const { identifier } = JSON.parse(read('src-tauri/tauri.conf.json'));

assert.equal(ANDROID_TEST_GROUP_URL, 'https://groups.google.com/g/halustudio_');
assert.equal(ANDROID_TEST_URL, `https://play.google.com/apps/testing/${identifier}`);
assert.equal(ANDROID_STORE_URL, `https://play.google.com/store/apps/details?id=${identifier}`);

const panel = read('src/components/download/AndroidTestSignup.tsx');
assert.match(panel, /destinations = \[ANDROID_TEST_GROUP_URL, ANDROID_TEST_URL, ANDROID_STORE_URL\]/);
assert.doesNotMatch(panel, /<iframe|<form|authuser|docs\.google\.com\/forms/);
for (const route of ['download', 'android-test']) {
    assert.match(read(`src/app/${route}/page.tsx`), /<AndroidTestSignup\s*\/>/);
}
console.log('Android invitation URLs and shared sign-up panel verified.');
