const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const context = vm.createContext({
  chrome: { runtime: { onInstalled: { addListener() {} }, onStartup: { addListener() {} }, onMessage: { addListener() {} } }, alarms: { onAlarm: { addListener() {} } } },
  crypto: webcrypto, TextEncoder, URL, Date, console,
});
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname, '../background.js'), 'utf8'), context);
const run = (code) => vm.runInContext(code, context);

test('irrelevant text changes do not alter keyword-filtered content', () => {
  assert.equal(run(`cleanText('Engineer opening. Sales opening.', 'engineer')`), run(`cleanText('Engineer opening. Sales closed.', 'engineer')`));
  assert.notEqual(run(`cleanText('Engineer opening.', 'engineer')`), run(`cleanText('Engineer closed.', 'engineer')`));
});
test('posting age is unknown without evidence', () => {
  assert.equal(run(`detectPostingAge({html:'',text:''}, '2026-12-14T12:00:00Z').bucket`), 'unknown');
});
test('structured job posting date is used', () => {
  assert.equal(run(`detectPostingAge({html:'<script type="application/ld+json">{"@type":"JobPosting","datePosted":"2026-12-13T12:00:00Z"}</script>',text:''}, '2026-12-14T12:00:00Z').ageDays`), 1);
});
test('a first check establishes baseline; later changes are detected', async () => {
  run(`getSettings = async () => ({useRenderedPage:false});
    fetchPageText = async () => ({text:'Engineer opening',title:'Careers'});
    replaceJob = async (job) => { globalThis.savedJob = job; };`);
  assert.equal((await run(`checkAndSave({id:'demo',url:'https://example.com'}, 'manual')`)).changed, false);
  assert.equal((await run(`checkAndSave(savedJob, 'manual')`)).changed, false);
  run(`fetchPageText = async () => ({text:'Engineer closed',title:'Careers'});`);
  assert.equal((await run(`checkAndSave(savedJob, 'manual')`)).changed, true);
});
