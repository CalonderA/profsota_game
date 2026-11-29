const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../shared/js/common.js'), 'utf8');
const context = vm.createContext({ Math });
vm.runInContext(source.slice(source.indexOf('  const SKINS_BY_SPEC ='), source.indexOf('  let skinIndex =')) +
  ';globalThis.skins = Object.values(SKINS_BY_SPEC).flat();', context);
vm.runInContext(source.slice(source.indexOf('  const skinProfiles ='), source.indexOf('  function renderSkinDesc(')), context);
vm.runInContext(source.slice(source.indexOf('  const SPECIALIST_APPEARANCES ='), source.indexOf('  function drawMiner(')), context);

function record(skin, phase, now = 0, wave = 0, inDepartment = true) {
  const upper = [], legs = [];
  let child = 0;
  const stack = [];
  const log = (...entry) => {
    (stack.some(scope => scope === 1 || scope === 2) ? legs : upper).push(entry);
  };
  const drawing = new Proxy({}, {
    get(target, name) {
      if (name === 'save') return () => { stack.push(stack.length === 1 ? ++child : 0); log('save'); };
      if (name === 'restore') return () => { log('restore'); stack.pop(); };
      if (name === 'createLinearGradient') return (...args) => {
        log(name, ...args);
        return { addColorStop: (...stop) => log('colorStop', ...stop) };
      };
      return (...args) => log(name, ...args);
    },
    set(target, name, value) { log('set', name, value); return true; }
  });
  context.drawSkinBody(drawing, skin, now, wave, inDepartment ? { walkAmount: 1, walkPhase: phase } : null);
  assert.equal(stack.length, 0, `${skin.id}: canvas state is balanced`);
  return { upper, legs };
}

for (const skin of context.skins) {
  const first = record(skin, 0, 0);
  const next = record(skin, Math.PI / 2, 700);
  assert.deepEqual(next.upper, first.upper, `${skin.id}: body, arms and equipment stay still`);
  assert.notDeepEqual(next.legs, first.legs, `${skin.id}: legs take a step`);
}

const specialistIds = ['kip_metrolog', 'ts_engineer', 'e_relay', 'reu_mounter'];
const silhouettes = specialistIds.map(id => {
  const skin = context.skins.find(item => item.id === id);
  const drawing = record(skin, 0);
  const greeting = record(skin, 0, 0, 1, false);
  const portrait = record(skin, 0, 0, 0, false);
  assert.notDeepEqual(greeting.upper, portrait.upper, `${id}: selection greeting remains animated`);
  return JSON.stringify(drawing.upper);
});
assert.equal(new Set(silhouettes).size, 4, 'All four specialists have distinct drawings');
console.log(`PASS: ${context.skins.length} skins animate only legs in the department; four distinct specialists retain selection greetings.`);
