const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const shared = read('shared/js/common.js');
function body(source, marker) {
  const start = source.indexOf('{', source.indexOf(marker));
  assert(start >= 0, marker);
  let depth = 1, end = start + 1;
  while (depth) { if (source[end] === '{') depth++; if (source[end] === '}') depth--; end++; }
  return source.slice(start + 1, end - 1);
}
const exits = new Set();
for (const spec of ['kip', 'ts', 'p', 'ksk', 'e', 'reu']) {
  const context = vm.createContext({ W: 23, H: 15, WALL: 1, FLOOR: 0 });
  context.window = context;
  vm.runInContext(shared.slice(shared.indexOf('  const WORKSTATION_DEFS ='), shared.indexOf('  function newLevel()')), context);
  const name = spec[0].toUpperCase() + spec.slice(1);
  if (['p', 'ksk', 'e', 'reu'].includes(spec)) {
    const source = read(`specialties/${spec}/${spec}.js`);
    const constant = spec.toUpperCase() + '_STATIONS';
    const start = source.indexOf('const ' + constant);
    vm.runInContext(source.slice(start, source.indexOf(';', start) + 1), context);
    const room = ['e', 'reu'].includes(spec) ? read(`specialties/${spec}/room.js`) : source;
    const marker = spec === 'e' ? 'setupEMap = map =>' : spec === 'reu' ? 'window.setupReuMap = map =>' : `function setup${name}Map(m)`;
    context.map = vm.runInContext('makeWorkshop()', context);
    vm.runInContext(`(function(${['e','reu'].includes(spec) ? 'map' : 'm'}){${body(room, marker)}})(map)`, context);
    context.stations = vm.runInContext(constant, context);
  } else {
    const room = read(`specialties/${spec}/room.js`);
    context.map = vm.runInContext('makeWorkshop()', context);
    if (spec === 'ts') {
      const start = room.indexOf('const layout=');
      vm.runInContext(room.slice(start, room.indexOf(';', start) + 1), context);
    }
    vm.runInContext(`(function(map){${body(room, spec === 'kip' ? 'window.setupKipMap = map =>' : 'window.setupTsMap=map=>')}})(map)`, context);
    context.stations = vm.runInContext('WORKSTATION_DEFS.' + spec, context);
  }
  context.currentSpec = spec;
  const exitStart = shared.indexOf('    exitCell = { ...(');
  vm.runInContext(shared.slice(exitStart, shared.indexOf(';', exitStart) + 1), context);
  const { map, stations, exitCell } = context;
  exits.add(`${exitCell.x},${exitCell.y}`);
  const visited = new Set(['11,6']), queue = [[11,6]];
  for (let i = 0; i < queue.length; i++) {
    const [x,y] = queue[i];
    for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
      if (map[ny]?.[nx] === 0 && !visited.has(key)) { visited.add(key); queue.push([nx,ny]); }
    }
  }
  for (const point of [...stations, exitCell]) assert(visited.has(`${point.x},${point.y}`), `${spec}: unreachable ${point.x},${point.y}`);
  assert(!stations.some(s => s.x === exitCell.x && s.y === exitCell.y), spec + ': exit overlaps station');
  console.log('PASS: ' + spec + ' stations and exit are reachable');
}
assert.equal(exits.size, 6, 'Each specialty has its own exit location');
