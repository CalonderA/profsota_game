/* Сота в производственных лабораториях. Программирование ведёт собственный сюжет. */
(() => {
  'use strict';
  const tasks = {
    kip: ['Ой, показания приборов не сходятся! Наугад неисправность не найти. Поможешь? Проверь цепи измерительным прибором и сравни результаты с нормой на стенде.', 'На осциллографе странный сигнал… Давай разберёмся, что происходит с оборудованием! Исследуй осциллограмму и найди неисправность.', 'Привод никак не выйдет на устойчивый режим! Побудешь наладчиком? Настрой регулятор по заданию стенда и добейся устойчивой работы.', 'Кажется, датчик врёт! С такими показаниями автоматике нельзя доверять. Давай откалибруем его: сравни входной сигнал с показаниями прибора.', 'Остался последний шаг: собрать цепь управления! Без соединений оборудование не заработает. Найди нужные контакты и соедини их по схеме стенда.'],
    ts: ['Ой, а давлению в системе точно можно доверять? Давай сначала проверим манометры! Выполни поверку по заданию стенда.', 'Насос есть, а тепло само до потребителей не доберётся! Помоги наладить циркуляцию: настрой насосное оборудование и байпас по схеме.', 'Теперь заглянем в котельную. Горелке нужен правильный режим — поможешь его подобрать? Настрой её по инструкции стенда.', 'Вот незадача: участки труб есть, а готовой трассы нет! Давай доставим тепло по адресу. Соедини трубопровод в рабочий маршрут.', 'Тепло уже рядом! Осталось правильно передать его через теплообменник. Настрой параметры по заданию стенда — проверим, как ты справишься!'],
    e: ['Нам принесли детали щита, а готового распределения питания пока нет! Соберём его вместе? Установи элементы по обозначениям на учебном стенде.', 'Розетка ещё не подключена! Здесь особенно важно не перепутать контакты. Найди L, N и PE и выполни подключения на стенде.', 'Ой, в цепи спряталась неисправность! Гадать не будем — берём мультиметр. Проверь участки цепи по заданию и найди причину.', 'Двигатель ждёт запуска! Поможешь подготовить схему «звезда — треугольник»? Собери её по инструкции учебного стенда.', 'До готового электрошкафа осталось совсем немного! Только детали пока не на своих местах. Давай закончим сборку: установи каждую по схеме.'],
    reu: ['Плата пока пустая — устройство так не заработает! Поможешь её оживить? Подбери компоненты по обозначениям и собери печатный модуль.', 'Ой, резисторы так похожи! Какой из них нам нужен? Расшифруй цветные полоски и определи сопротивление по заданию.', 'На экране осциллографа сигнал… Но что он нам говорит? Давай побудем исследователями: рассмотри осциллограмму и определи форму сигнала.', 'Форму сигнала мы изучили, теперь нужны точные числа! Сможешь прочитать амплитуду и частоту по сетке осциллографа?', 'Все детали готовы, а электронный модуль ещё не собран! Берёшься за финальную сборку? Найди каждому компоненту своё место.'],
    ksk: ['Компьютер приехал по частям! Давай превратим эти компоненты в систему. Найди подходящие разъёмы и собери ПК по заданию.', 'Ой, с компьютером что-то не так! Сначала выясним причину, а потом будем чинить. Проведи диагностику и найди неисправность.', 'Тревога, у серверного хранилища проблемные диски! Нам нужно вернуть его в строй. Проверь индикаторы и восстанови диски по заданию станции.', 'Компьютер перегревается! Так долго он не проработает. Поможешь? Найди причину, обслужи систему охлаждения и проверь результат диагностикой.', 'Компьютеры готовы, но им ещё нужна общая сеть! Давай свяжем их: соедини устройства по схеме и проверь подключения.']
  };
  const results = {
    kip: ['Теперь показания проверены — на них можно опираться!', 'Разобрались с сигналом и нашли неисправность!', 'Есть! Привод работает устойчиво!', 'Датчик откалиброван — показаниям снова можно доверять!', 'Цепь управления собрана!'],
    ts: ['Манометры проверены — теперь контролируем давление уверенно!', 'Насосное оборудование настроено!', 'Получилось! Режим горелки настроен!', 'Трасса собрана — у тепла появился маршрут!', 'Теплообменник настроен!'],
    e: ['Распределительный щит собран!', 'Все контакты на своих местах — подключение готово!', 'Нашли неисправность! Измерения помогли разобраться!', 'Схема пуска двигателя готова!', 'Электрошкаф собран — отличная работа!'],
    reu: ['Печатный модуль собран!', 'Разгадали цветные полоски — нужный номинал найден!', 'Форма сигнала определена!', 'Амплитуда и частота прочитаны — осциллограмма раскрыла свои секреты!', 'Электронный модуль собран!'],
    ksk: ['Компьютер собран — все компоненты на своих местах!', 'Причина неисправности найдена!', 'Серверное хранилище снова в строю!', 'Перегрев побеждён — проверка пройдена!', 'Устройства соединены в сеть!']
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
      show(`«${station.title}». ${task}`, 'thinking');
      host ||= [...document.querySelectorAll('dialog[open], [role="dialog"], .calib-shell, .pipe-shell')].find(node => !node.closest('.hidden, [hidden]') && node.checkVisibility());
      const banner = host?.querySelector('.clicker-banner:not(.hidden)');
      if (banner) host = banner;
      // The network scene already has live step-by-step instructions in its grid.
      const networkHint = host?.matches('.ksk-network') && host.querySelector('.nw-hint');
      if (networkHint) {
        networkHint.classList.add('workshop-sota-task');
        networkHint.setAttribute('aria-label', 'Сота — текущее задание по сети');
        if (!networkHint.querySelector('.workshop-sota-face')) networkHint.querySelector('h3')?.prepend(face('thinking'));
        return;
      }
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
      const completed = station || current;
      const result = results[spec]?.[completed?.stationType] || 'Задание выполнено!';
      show(target ? `Ура! ${result} Теперь идём к станции «${target.title}». ${tasks[spec][target.stationType]}` : `Ура! ${result} Все станции пройдены! Я рада нашим успехам. Подходи ко мне у выхода — завершим практику.`, 'happy');
      current = null;
    },
    cancel() {
      if (!guide) return;
      const target = current || next();
      show(`Пока не получилось? Ничего, разберёмся вместе!${target ? ' Вернись к станции «' + target.title + '». ' + tasks[spec][target.stationType] : ' Давай попробуем ещё раз!'}`, 'sad');
    }
  };
})();
