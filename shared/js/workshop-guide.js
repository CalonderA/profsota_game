/* Сота в производственных лабораториях. Программирование ведёт собственный сюжет. */
(() => {
  'use strict';
  const tasks = {
    kip: ['Помоги мне проверить показания измерительного прибора. Выполни измерения по инструкции стенда.', 'Давай найдём неисправность оборудования по сигналу на осциллографе.', 'Настрой регулятор привода: добейся устойчивой работы по заданию стенда.', 'Откалибруй датчик. Сопоставь входной сигнал и показания прибора.', 'Помоги собрать электрическую схему: соедини контакты по заданию стенда.'],
    ts: ['Проверь давление с помощью манометра и выполни задание стенда.', 'Помоги настроить насосное оборудование и байпас по схеме.', 'Настрой горелку котельной по инструкции. Добейся правильного режима работы.', 'Давай соберём трубопровод: соедини участки в рабочую трассу.', 'Настрой теплообменное оборудование по заданным параметрам.'],
    e: ['Давай соберём распределительный щит. Установи элементы по обозначениям.', 'Помоги подключить розетку: найди правильные подключения L, N и PE.', 'Найди неисправность с помощью мультиметра. Проверь цепь по заданию.', 'Подготовь пуск электродвигателя по схеме «звезда — треугольник».', 'Давай соберём электрошкаф: установи детали на свои места.'],
    reu: ['Собери печатный модуль: подбери компоненты по обозначениям.', 'Помоги расшифровать цветовую маркировку резистора.', 'Рассмотри осциллограмму и определи форму сигнала.', 'Прочитай амплитуду и частоту сигнала по сетке осциллографа.', 'Давай соберём электронный модуль: установи компоненты на свои места.'],
    ksk: ['Давай соберём компьютер. Найди подходящие разъёмы для его компонентов.', 'Помоги найти причину неисправности компьютера. Выполни диагностику.', 'Подготовь серверное хранилище: установи и подключи диски по заданию.', 'Помоги обслужить компьютер. Выполни этапы ремонта и проверки.', 'Давай построим сеть: соедини устройства по заданной схеме.']
  };
  const labels = { neutral: 'Сота спокойна', thinking: 'Сота задумалась', hint: 'Сота подсказывает', happy: 'Сота радуется', sad: 'Сота грустит' };
  let spec, stations = [], current, guide, message = '', joyTimer;
  function face(emotion) {
    const node = document.createElement('span');
    node.className = 'workshop-sota-face';
    node.dataset.emotion = emotion;
    node.setAttribute('role', 'img');
    node.setAttribute('aria-label', labels[emotion]);
    return node;
  }
  function widget(compact = false) {
    const node = document.createElement('aside');
    node.className = 'workshop-sota' + (compact ? ' workshop-sota-task' : '');
    node.setAttribute('aria-label', compact ? 'Задание от Соты' : 'Сота — наставник');
    node.innerHTML = '<button type="button" class="workshop-sota-avatar" aria-expanded="true" aria-label="Свернуть подсказку Соты"></button><div class="workshop-sota-speech"><strong>СОТА · '+(compact ? 'ТВОЁ ЗАДАНИЕ' : 'НАСТАВНИК')+'</strong><p role="status" aria-live="polite" aria-atomic="true"></p></div>';
    node.querySelector('button').append(face(compact ? 'thinking' : 'neutral'));
    node.querySelector('button').onclick = () => {
      const collapsed = node.classList.toggle('is-collapsed');
      node.querySelector('button').setAttribute('aria-expanded', String(!collapsed));
      node.querySelector('button').setAttribute('aria-label', collapsed ? 'Показать подсказку Соты' : 'Свернуть подсказку Соты');
      node.querySelector('p').textContent = collapsed ? '...' : node.dataset.message;
    };
    return node;
  }
  function show(text, emotion) {
    if (!guide) return;
    message = text;
    guide.dataset.message = text;
    guide.dataset.emotion = emotion;
    guide.querySelector('p').textContent = guide.classList.contains('is-collapsed') ? '...' : text;
    const portrait = guide.querySelector('.workshop-sota-face');
    portrait.dataset.emotion = emotion;
    portrait.setAttribute('aria-label', labels[emotion]);
    clearTimeout(joyTimer);
    guide.classList.remove('is-happy');
    if (emotion === 'happy') {
      void guide.offsetWidth;
      guide.classList.add('is-happy');
      joyTimer = setTimeout(() => guide.classList.remove('is-happy'), 2400);
    }
  }
  function next() { return stations.find(station => !station.done); }
  window.WorkshopGuide = {
    isTarget(station) { return !!guide && !!station && next()?.stationType === station.stationType; },
    isAvailable(station) { return !guide || !station || station.done || this.isTarget(station); },
    lockedHint() {
      const target = next();
      return target ? `Сота: сначала пройди станцию «${target.title}». ${tasks[spec][target.stationType]}` : 'Все станции уже пройдены!';
    },
    remind() {
      show(this.lockedHint(), 'hint');
    },
    start(specialty, list) {
      if (!tasks[specialty]) return;
      spec = specialty; stations = list; current = null;
      guide?.remove();
      guide = widget();
      document.getElementById('stage').append(guide);
      const first = next();
      show(`Начнём практику! Подойди к станции «${first.title}». ${tasks[spec][first.stationType]}`, 'neutral');
    },
    station(station, host) {
      if (!guide || !station || station.done) return;
      current = station;
      const task = tasks[spec][station.stationType];
      show(`Станция ${stations.indexOf(station) + 1} из ${stations.length}: «${station.title}». ${task}`, 'thinking');
      host ||= [...document.querySelectorAll('dialog[open], [role="dialog"], .calib-shell, .pipe-shell')].find(node => !node.closest('.hidden, [hidden]') && node.checkVisibility());
      const banner = host?.querySelector('.clicker-banner:not(.hidden)');
      if (banner) host = banner;
      // The service workshop has a fixed grid and its own live repair instructions.
      // Use that card for Sota instead of adding another grid row.
      const repairCard = host?.matches('.pc-service') && host.querySelector('.pc-help-card');
      if (repairCard) {
        if (!repairCard.classList.contains('workshop-sota-task')) {
          repairCard.classList.add('workshop-sota-task');
          repairCard.setAttribute('aria-label', 'Сота — текущее задание по ремонту');
          repairCard.querySelector('.pc-help-art')?.remove();
          const avatar = document.createElement('button');
          avatar.type = 'button';
          avatar.className = 'workshop-sota-avatar';
          avatar.setAttribute('aria-expanded', 'true');
          avatar.setAttribute('aria-label', 'Свернуть задание Соты');
          avatar.append(face('thinking'));
          const copy = repairCard.querySelector('.pc-help-copy');
          const dots = document.createElement('span');
          dots.textContent = '...'; dots.hidden = true;
          avatar.onclick = () => {
            copy.hidden = !copy.hidden;
            dots.hidden = !copy.hidden;
            avatar.setAttribute('aria-expanded', String(!copy.hidden));
            avatar.setAttribute('aria-label', copy.hidden ? 'Показать задание Соты' : 'Свернуть задание Соты');
          };
          repairCard.prepend(avatar);
          repairCard.append(dots);
        }
        return;
      }
      if (host && !host.querySelector('.workshop-sota-task')) {
        const brief = widget(true);
        brief.dataset.message = task;
        brief.querySelector('p').textContent = task;
        const header = host.querySelector('header, .calib-head, .pipe-head');
        if (header) header.after(brief); else host.prepend(brief);
      }
    },
    success(station) {
      if (!guide) return;
      const target = next();
      show(target ? `Ура! «${station?.title || current?.title || 'Задание'}» выполнено! Теперь идём к станции «${target.title}». ${tasks[spec][target.stationType]}` : 'Ура! Все станции пройдены! Я рада нашим успехам. Подходи ко мне у выхода — завершим практику.', 'happy');
      current = null;
    },
    cancel() {
      if (!guide) return;
      const target = current || next();
      show(`Эх, задание осталось незавершённым… Немного грустно. Давай попробуем ещё раз!${target ? ' Я жду тебя у станции «' + target.title + '».' : ''}`, 'sad');
    }
  };
})();
