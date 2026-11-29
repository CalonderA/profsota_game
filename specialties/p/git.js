'use strict';

// This exercise simulates Git; no commands or network requests are executed.
const P_GIT_COMMANDS = [
 { id: 'add', code: 'git add .', description: 'Добавьте файлы в индекс.' },
 { id: 'commit', code: 'git commit -m "Готовая версия"', description: 'Создайте коммит с описанием.' },
 { id: 'push', code: 'git push origin main', description: 'Отправьте проект в репозиторий.' }
];
const P_GIT_FILES = {
 'main.cpp': '#include "Game.h"\n\nint main() {\n    Game game;\n    game.run();\n    return 0;\n}',
 'Player.cpp': '#include "Player.h"\n\nvoid Player::move(float dt) {\n    position.x += speed * dt;\n}',
 'Game.cpp': '#include "Game.h"\n\nvoid Game::run() {\n    while (window.isOpen()) {\n        update();\n        render();\n    }\n}',
 'CMakeLists.txt': 'cmake_minimum_required(VERSION 3.16)\nproject(SotaGame LANGUAGES CXX)\nset(CMAKE_CXX_STANDARD 17)\nadd_executable(Game main.cpp Player.cpp Game.cpp)'
};

function pGitValidate(sequence) {
 if (sequence.length !== 3 || new Set(sequence).size !== 3) return 'Выберите все три команды.';
 if (sequence[0] !== 'add') return 'Сначала добавьте файлы в индекс: git add .';
 if (sequence[1] !== 'commit') return 'После добавления файлов создайте коммит. Отправлять проект пока рано.';
 if (sequence[2] !== 'push') return 'После коммита отправьте изменения: git push origin main.';
 return '';
}

function pGitIcon(name) {
 const paths = {
  branch: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="6" r="2"/><path d="M6 7v10m0-4c8 0 12-2 12-5"/>',
  terminal: '<path d="m4 5 6 7-6 7m9 0h7"/>',
  folder: '<path d="M3 6h7l2 3h9v11H3zM3 6V4h7l2 2h8v3"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>'
 };
 return `<svg class="p-git-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.branch}</svg>`;
}

window.openPGameDevelopment = function(done, cancel) {
 const previousFocus = document.activeElement;
 const overlay = document.createElement('div');
 overlay.className = 'p-git-overlay';
 overlay.innerHTML = `<section class="p-git-lab" role="dialog" aria-modal="true" aria-labelledby="pGitTitle">
  <header class="p-git-header"><span class="p-git-brand">${pGitIcon('branch')} Путь к <b>СОТЕ</b></span><span class="p-git-breadcrumb">Станция программистов <span aria-hidden="true">›</span> Разработка игр</span><span class="p-git-session">ПРАКТИКА / 04</span><button type="button" class="p-git-close" aria-label="Выйти из задания">${pGitIcon('close')}</button></header>
  <div class="p-git-layout">
   <aside class="p-git-task"><span class="p-git-eyebrow">GAME-04 · Публикация проекта</span><div class="p-git-task-symbol">${pGitIcon('branch')}</div><h1 id="pGitTitle">Работа с Git</h1><p class="p-git-task-lead">От кода — к релизу.</p><h2>Ваша задача</h2><p>Отправьте готовый игровой проект на C++ в удалённый репозиторий через Git.</p><h2>Порядок действий</h2><ol>${P_GIT_COMMANDS.map(item => `<li>${item.description}</li>`).join('')}</ol><div class="p-git-repo"><span>${pGitIcon('folder')} sota / game</span><span>${pGitIcon('branch')} main <i>→</i> origin</span></div><p class="p-git-note">Учебная симуляция. Репозиторий <code>origin</code> и ветка <code>main</code> уже настроены.</p></aside>
   <div class="p-git-workspace">
    <div class="p-git-toolbar"><div><span class="p-git-eyebrow">Рабочая область</span><h2>Подготовьте отправку</h2></div><ol class="p-git-progress" aria-label="Выбрано команд"><li>1</li><li>2</li><li>3</li></ol></div>
    <div class="p-git-desktop">
     <aside class="p-git-project"><h3>${pGitIcon('folder')} ПРОЕКТ <span>C++</span></h3><p>⌄ &nbsp; Game <small>4 файла</small></p><div class="p-git-file-list"></div><div class="p-git-project-info">${pGitIcon('branch')} main <span>4 изменения</span></div></aside>
     <section class="p-git-window"><div class="p-git-tabs" role="tablist" aria-label="Рабочая область"><button type="button" id="pGitTerminalTab" role="tab" aria-selected="true" aria-controls="pGitTerminal">❯_ Терминал (Git)</button><button type="button" id="pGitFilesTab" role="tab" aria-selected="false" aria-controls="pGitFilePreview" tabindex="-1">Файлы проекта</button></div><div id="pGitTerminal" class="p-git-terminal" role="tabpanel" aria-labelledby="pGitTerminalTab" tabindex="0"><div class="p-git-log" role="log" aria-live="polite"></div></div><div id="pGitFilePreview" class="p-git-preview" role="tabpanel" aria-labelledby="pGitFilesTab" tabindex="0" hidden><strong class="p-git-filename"></strong><pre></pre></div></section>
    </div>
    <div class="p-git-statusbar"><span>${pGitIcon('branch')} main</span><span class="p-git-terminal-state">Терминал готов</span><span>UTF-8 · Git</span></div>
    <div class="p-git-controls"><div class="p-git-controls-head"><p class="p-git-instruction">Соберите последовательность</p><span class="p-git-count">0 / 3</span></div><p class="p-git-controls-hint">Нажимайте команды в нужном порядке. Выбранную команду можно убрать.</p><div class="p-git-command-bank" role="group" aria-label="Команды Git"></div><ol class="p-git-sequence" aria-label="Выбранный порядок команд"></ol><div class="p-git-feedback" role="status"></div><div class="p-git-actions"><button type="button" class="p-git-reset">Сбросить порядок</button><button type="button" class="p-git-submit" disabled>${pGitIcon('upload')} Отправить в репозиторий</button></div></div>
    <section class="p-git-success" role="status" hidden><span class="p-git-success-icon" aria-hidden="true">✓</span><div><h2>Задание выполнено!</h2><p>Проект на C++ успешно отправлен в Git-репозиторий.</p><p class="p-git-reward"></p></div></section>
    <button type="button" class="p-git-finish" hidden>Вернуться в лабораторию</button>
   </div>
  </div><footer class="p-git-footer">Выход из незавершённого задания: −15 света. Нажмите на выбранную команду, чтобы убрать её из порядка.</footer>
 </section>`;
 const q = selector => overlay.querySelector(selector);
 let sequence = [], mistakes = 0, solved = false, closed = false;
 const terminalTab = q('#pGitTerminalTab'), filesTab = q('#pGitFilesTab');
 const commandButtons = new Map();
 function showTab(files) {
  terminalTab.setAttribute('aria-selected', String(!files)); filesTab.setAttribute('aria-selected', String(files));
  terminalTab.tabIndex = files ? -1 : 0; filesTab.tabIndex = files ? 0 : -1;
  q('#pGitTerminal').hidden = files; q('#pGitFilePreview').hidden = !files;
 }
 terminalTab.onclick = () => showTab(false); filesTab.onclick = () => showTab(true);
 q('.p-git-tabs').addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const files = event.key === 'End' || (event.key !== 'Home' && filesTab.getAttribute('aria-selected') !== 'true');
  showTab(files); (files ? filesTab : terminalTab).focus();
 });
 function selectFile(name) {
  q('.p-git-filename').textContent = name;
  q('.p-git-preview pre').textContent = P_GIT_FILES[name];
  q('.p-git-file-list').querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.textContent === name)));
 }
 for (const name of Object.keys(P_GIT_FILES)) {
  const button = document.createElement('button'); button.type = 'button'; button.textContent = name;
  button.onclick = () => { selectFile(name); showTab(true); };
  q('.p-git-file-list').appendChild(button);
 }
 selectFile('main.cpp');
 function line(text, className = '') {
  const row = document.createElement('div'); row.className = className; row.textContent = text;
  q('.p-git-log').appendChild(row);
 }
 function renderTerminal(success = false) {
  q('.p-git-log').replaceChildren();
  if (!success) {
   line('SOTA / GAME — терминал проекта', 'p-git-terminal-heading');
   line('Ветка main · удалённый репозиторий origin', 'p-git-terminal-caption');
   line('4 файла готовы к публикации', 'p-git-terminal-caption');
   line('C:\\SOTA\\Game>', 'p-git-prompt');
   line('Выберите команды ниже, затем отправьте проект.', 'p-git-terminal-help');
   return;
  }
  line('C:\\SOTA\\Game> ' + P_GIT_COMMANDS[0].code, 'p-git-command');
  line('✓ Файлы добавлены (4)', 'p-git-ok');
  line('C:\\SOTA\\Game> ' + P_GIT_COMMANDS[1].code, 'p-git-command');
  line('[main a31b6c2] Готовая версия'); line('✓ Коммит создан', 'p-git-ok');
  line('C:\\SOTA\\Game> ' + P_GIT_COMMANDS[2].code, 'p-git-command');
  line('Отправка объектов: 100% (12/12), 4.2 МБ');
  line('Запись объектов: 100% (12/12), завершено.');
  line('✓ Проект успешно отправлен в репозиторий!', 'p-git-ok');
 }
 function update() {
  q('.p-git-sequence').replaceChildren();
  sequence.forEach((id, index) => {
   const item = document.createElement('li'), button = document.createElement('button'); button.type = 'button';
   button.textContent = `${index + 1}. ${P_GIT_COMMANDS.find(command => command.id === id).code}`;
   button.setAttribute('aria-label', 'Убрать команду: ' + button.textContent);
   button.onclick = () => { if (!solved) { sequence.splice(index, 1); update(); } };
   item.appendChild(button); q('.p-git-sequence').appendChild(item);
  });
  for (let index = sequence.length; index < 3; index++) {
   const item = document.createElement('li'); item.className = 'p-git-empty-slot';
   item.textContent = `${index + 1}. Выберите команду`;
   q('.p-git-sequence').appendChild(item);
  }
  q('.p-git-count').textContent = sequence.length + ' / 3';
  commandButtons.forEach((button, id) => { button.disabled = solved || sequence.includes(id); });
  q('.p-git-submit').disabled = sequence.length !== 3 || solved;
  q('.p-git-reset').disabled = sequence.length === 0 || solved;
  q('.p-git-feedback').textContent = '';
  q('.p-git-progress').querySelectorAll('li').forEach((item, index) => {
   item.classList.toggle('is-ready', index < sequence.length);
   item.classList.toggle('is-done', solved);
   item.textContent = solved ? '✓' : index + 1;
  });
 }
 for (const id of ['push', 'add', 'commit']) {
  const command = P_GIT_COMMANDS.find(item => item.id === id);
  const button = document.createElement('button'); button.type = 'button'; button.dataset.command = id;
  const prefix = document.createElement('span'); prefix.textContent = 'git';
  button.append(prefix, document.createTextNode(command.code.slice(3)));
  button.onclick = () => { if (!closed && !solved && !sequence.includes(id)) { sequence.push(id); update(); } };
  commandButtons.set(id, button); q('.p-git-command-bank').appendChild(button);
 }
 q('.p-git-reset').onclick = () => { if (!solved) { sequence = []; update(); commandButtons.get('add').focus(); } };
 q('.p-git-submit').onclick = () => {
  if (closed || solved) return;
  const error = pGitValidate(sequence);
  if (error) { mistakes++; q('.p-git-feedback').textContent = error + ' Измените порядок и попробуйте ещё раз.'; return; }
  solved = true; update(); showTab(false); renderTerminal(true);
  overlay.classList.toggle('is-complete', true);
  q('.p-git-toolbar h2').textContent = 'Проект опубликован';
  q('.p-git-terminal-state').textContent = 'Синхронизировано с origin/main';
  q('.p-git-project-info span').textContent = 'Нет изменений';
  q('.p-git-controls').hidden = true; q('.p-git-success').hidden = false; q('.p-git-finish').hidden = false;
  q('.p-git-reward').textContent = '+' + Math.max(50, 200 - mistakes * 25) + ' очков';
  q('.p-git-finish').focus();
 };
 function close() {
  if (closed) return;
  closed = true; overlay.remove();
  if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  if (solved) done(Math.max(50, 200 - mistakes * 25)); else cancel?.();
 }
 function leave() { if (closed || overlay.pExitConfirmation) return; if (solved) close(); else window.confirmPMinigameExit(overlay, close); }
 q('.p-git-close').onclick = leave; q('.p-git-finish').onclick = close;
 overlay.addEventListener('keydown', event => {
  event.stopPropagation();
  if (event.key === 'Escape') { event.preventDefault(); leave(); return; }
  if (event.key !== 'Tab') return;
  const controls = [...overlay.querySelectorAll('button:not(:disabled), [tabindex="0"]')].filter(item => !item.closest('[hidden]') && item.tabIndex !== -1);
  const first = controls[0], last = controls[controls.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
 });
 document.body.appendChild(overlay); renderTerminal(); update(); q('.p-git-close').focus({ preventScroll: true });
};
