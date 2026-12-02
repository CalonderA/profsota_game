(() => {
  'use strict';
  const guide = document.getElementById('sotaGuide');
  if (!guide) return;
  const message = document.getElementById('sotaMessage');
  const next = guide.querySelector('.sota-next');
  const avatar = guide.querySelector('.sota-avatar');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const compact = window.matchMedia('(max-width: 1100px)');
  const shortScreen = window.matchMedia('(max-width: 1100px) and (max-height: 700px)');
  const panelDetails = document.querySelector('.panel-details');
  function fitDescription() { panelDetails.open = !shortScreen.matches; }
  fitDescription();
  shortScreen.addEventListener('change', fitDescription);
  if (compact.matches) {
    message.textContent = 'Привет! Выбери соту и специальность.';
    next.textContent = 'Выбрать';
  }
  let selection = null;
  let selectedCluster = null;
  let timer;
  let collapsed = false;
  const names = { kip: 'КИП', ts: 'ТС', e: 'Электрооборудование', reu: 'РЭУ', p: 'Программирование', ksk: 'КСК' };
  const clusters = { blue: ['kip', 'ts'], red: ['e', 'reu'], grey: ['p', 'ksk'] };

  function showChoice() {
    clearTimeout(timer);
    guide.dataset.stage = collapsed ? 'collapsed' : selection ? 'selected' : 'choosing';
    document.body.classList.toggle('sota-choosing', !selection);
    document.body.classList.toggle('sota-ready', !!selection);
    document.querySelectorAll('.spec-node, .mobile-spec-list button').forEach(option => {
      const inCluster = !selectedCluster || option.closest('.cluster')?.dataset.spec === selectedCluster
        || clusters[selectedCluster].includes(option.dataset.spec);
      option.classList.toggle('sota-option', !selection && inCluster);
    });
    if (collapsed) {
      message.textContent = '...';
      return;
    }
    message.textContent = selection
      ? `Отлично! ${names[selection]}. Теперь нажми кнопку входа под описанием специальности — и начнём практику!`
      : 'Выбери специальность, с которой хочешь познакомиться. Я подсветила варианты для тебя!';
    next.textContent = selection ? 'К началу практики' : 'Показать специальности';
    if (compact.matches) {
      const shortName = selection === 'e' ? 'Э' : selection === 'p' ? 'П' : names[selection];
      message.textContent = selection ? `${shortName}: нажми «Войти» под описанием.` : 'Выбери соту, затем специальность.';
      next.textContent = selection ? 'К практике' : 'Выбрать';
    }
  }

  compact.addEventListener('change', () => {
    if (guide.dataset.stage !== 'arriving' && guide.dataset.stage !== 'greeting') showChoice();
  });

  next.addEventListener('click', () => {
    if (guide.dataset.stage === 'arriving' || guide.dataset.stage === 'greeting') {
      showChoice();
      return;
    }
    const target = selection ? document.querySelector('#panelActions a')
      : window.matchMedia('(max-width: 1100px)').matches
        ? document.querySelector('.mobile-spec-list .sota-option') : document.querySelector('.spec-node.sota-option');
    target?.scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth', block: 'center' });
    target?.focus({ preventScroll: true });
  });

  avatar.addEventListener('click', () => {
    clearTimeout(timer);
    collapsed = !collapsed;
    guide.classList.toggle('is-collapsed', collapsed);
    avatar.setAttribute('aria-expanded', String(!collapsed));
    avatar.setAttribute('aria-label', collapsed ? 'Показать подсказку Соты' : 'Скрыть подсказку Соты');
    showChoice();
  });
  document.addEventListener('sota:selection', event => {
    clearTimeout(timer);
    selection = names[event.detail.key] ? event.detail.key : null;
    selectedCluster = Object.hasOwn(clusters, event.detail.key) ? event.detail.key : null;
    showChoice();
  });

  // The SVG choices support the same keyboard interaction as the mobile buttons.
  document.querySelectorAll('.spec-node').forEach(node => {
    node.setAttribute('tabindex', '0');
    node.setAttribute('role', 'button');
    node.setAttribute('aria-label', node.querySelector('.node-caption')?.textContent || node.id);
    node.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        node.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
    });
  });
  timer = setTimeout(() => {
    guide.dataset.stage = 'greeting';
    timer = setTimeout(showChoice, 4500);
  }, motion.matches ? 0 : 1800);
})();
