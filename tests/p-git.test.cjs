const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function setup() {
 let overlay, completed = [], cancellations = 0, confirmExit;
 class Node {
  constructor() { this.children = []; this.nodes = new Map(); this.attrs = {}; this.dataset = {}; this.hidden = false; this.disabled = false; this.isConnected = true; this.tabIndex = 0; this.events = {}; this.classList = { toggle() {} }; }
  querySelector(selector) {
   if (!this.nodes.has(selector)) {
    const node = new Node();
    if (['.p-git-success', '.p-git-finish', '#pGitFilePreview'].includes(selector)) node.hidden = true;
    if (selector === '.p-git-progress') node.children = [new Node(), new Node(), new Node()];
    this.nodes.set(selector, node);
   }
   return this.nodes.get(selector);
  }
  querySelectorAll(selector) { return this.children; }
  setAttribute(key, value) { this.attrs[key] = value; }
  getAttribute(key) { return this.attrs[key]; }
  append(...nodes) { nodes.forEach(node => this.appendChild(node)); }
  appendChild(node) { this.children.push(node); node.parent = this; }
  replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
  addEventListener(key, callback) { this.events[key] = callback; }
  remove() { this.removed = true; this.isConnected = false; }
  focus() { document.activeElement = this; }
 }
 const document = {
  activeElement: new Node(), createElement: () => new Node(), createTextNode: text => ({ textContent: text }),
  body: { appendChild(node) { overlay = node; } }
 };
 const window = { confirmPMinigameExit(game, close) { confirmExit = close; } };
 const context = vm.createContext({ window, document, Math, Set });
 vm.runInContext(fs.readFileSync(path.join(__dirname, '../specialties/p/git.js'), 'utf8'), context);
 window.openPGameDevelopment(bonus => completed.push(bonus), () => cancellations++);
 const q = selector => overlay.querySelector(selector);
 const choose = id => {
  const button = q('.p-git-command-bank').children.find(item => item.dataset.command === id);
  assert(!button.disabled, `${id} is available`); button.onclick();
 };
 return { context, overlay, q, choose, completed, document, get cancellations() { return cancellations; }, acceptExit() { assert(confirmExit); confirmExit(); } };
}

test('only add → commit → push is accepted', () => {
 const app = setup();
 const validate = sequence => vm.runInContext(`pGitValidate(${JSON.stringify(sequence)})`, app.context);
 assert.equal(validate(['add', 'commit', 'push']), '');
 for (const sequence of [[], ['add'], ['add', 'commit'], ['push', 'add', 'commit'], ['commit', 'add', 'push'], ['add', 'push', 'commit'], ['add', 'add', 'push'], ['add', 'commit', 'other']]) assert(validate(sequence));
});

test('wrong order gives feedback; reset permits retry; success credits exactly once on return', () => {
 const app = setup();
 assert(app.q('.p-git-submit').disabled);
 ['push', 'add', 'commit'].forEach(app.choose);
 app.q('.p-git-submit').onclick();
 assert(app.q('.p-git-feedback').textContent.length > 0);
 assert(app.q('.p-git-success').hidden); assert.deepEqual(app.completed, []);
 app.q('.p-git-reset').onclick();
 ['add', 'commit', 'push'].forEach(app.choose);
 app.q('.p-git-submit').onclick();
 assert.equal(app.q('.p-git-success').hidden, false);
 assert(app.q('.p-git-controls').hidden);
 const transcript = app.q('.p-git-log').children.map(row => row.textContent).join('\n');
 assert(transcript.includes('git add .')); assert(transcript.includes('git commit -m')); assert(transcript.includes('git push origin main'));
 assert(transcript.includes('Файлы добавлены (4)')); assert(transcript.includes('Проект успешно отправлен'));
 app.q('.p-git-submit').onclick(); app.q('.p-git-finish').onclick(); app.q('.p-git-finish').onclick();
 assert.deepEqual(app.completed, [175]); assert.equal(app.cancellations, 0);
});

test('commands can be removed; files and terminal tabs work', () => {
 const app = setup();
 app.choose('add'); app.choose('push');
 app.q('.p-git-sequence').children[1].children[0].onclick();
 app.choose('commit'); app.choose('push'); assert(!app.q('.p-git-submit').disabled);
 app.q('.p-git-file-list').children[3].onclick();
 assert.equal(app.q('.p-git-filename').textContent, 'CMakeLists.txt');
 assert(app.q('.p-git-preview pre').textContent.includes('add_executable'));
 assert(app.q('#pGitTerminal').hidden); assert(!app.q('#pGitFilePreview').hidden);
 app.q('#pGitTerminalTab').onclick(); assert(!app.q('#pGitTerminal').hidden);
});

test('unsolved exit requires confirmation and never credits completion', () => {
 const app = setup(); app.q('.p-git-close').onclick();
 assert(!app.overlay.removed); assert.equal(app.cancellations, 0);
 app.acceptExit(); app.acceptExit();
 assert(app.overlay.removed); assert.equal(app.cancellations, 1); assert.deepEqual(app.completed, []);
});

test('Escape exits a solved exercise without penalty', () => {
 const app = setup(); ['add', 'commit', 'push'].forEach(app.choose); app.q('.p-git-submit').onclick();
 app.overlay.events.keydown({ key: 'Escape', stopPropagation() {}, preventDefault() {} });
 assert.deepEqual(app.completed, [200]); assert.equal(app.cancellations, 0);
});

test('game development station routes to the Git exercise', () => {
 const app = setup();
 vm.runInContext(fs.readFileSync(path.join(__dirname, '../specialties/p/programs.js'), 'utf8'), app.context);
 let calls = 0;
 app.context.window.openPGameDevelopment = () => calls++;
 app.context.window.startPStation(3, 0, () => {}, () => {});
 assert.equal(calls, 1);
});
