const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../specialties/ts/ts.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '../specialties/ts/index.html'), 'utf8');
function extract(name) {
  const start = source.indexOf('  function ' + name + '(');
  assert(start >= 0, name);
  return source.slice(start, source.indexOf('\n  }', start) + 4);
}
const nodes = new Map();
const frames = [];
const context = vm.createContext({
  Math,
  el: id => {
    if (!nodes.has(id)) nodes.set(id, { classList: { add() {} } });
    return nodes.get(id);
  },
  requestAnimationFrame: callback => { frames.push(callback); return frames.length; },
  checkPipeConnections() {}, drawBurnerCanvas() {}, drawAllManoCanvases() {},
  finishBurner() { assert.fail('Burner must not time out'); },
  finishManometer() { assert.fail('Manometers must not time out'); }
});
for (const name of ['tickBurner', 'tickManometer']) vm.runInContext(extract(name), context);
for (const [game, begin] of [
  ['bypassGame', 'beginBypassActive'], ['exchangerGame', 'beginExchangerActive'],
  ['pipeGame', 'beginPipesActive'], ['burnerGame', 'beginBurnerActive'],
  ['manoGame', 'beginManometerRound']
]) {
  context[game] = { active: true, phase: 'intro', gauges: [{ val: 0, goodVal: 0.4, valve: 'work' }] };
  vm.runInContext(extract(begin) + '\n' + begin + '();', context);
  assert.equal(context[game].phase, 'playing');
}
// Even after a day, animation frames keep running without failing either game.
for (const now of [60000, 3600000, 86400000]) {
  vm.runInContext(`tickBurner(${now}); tickManometer(${now});`, context);
}
assert(frames.length >= 8, 'Animated games continue requesting frames');
assert(!/deadline|TIME_MS|TimerUI/.test(source), 'No countdown or time penalties remain');
assert(!/class="pipe-(?:pill timer|timer-track)"/.test(html), 'No game timer UI remains');
console.log('PASS: all five TS games start without deadlines; animations survive elapsed time.');
