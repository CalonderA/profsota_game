'use strict';

window.openKskAssembly = function(done, cancel){
 const parts = {
  cpu: {
   name:'Процессор', socket:'Сокет CPU',
   socketHelp:'В этот квадратный сокет ставят процессор.',
   hint:'Процессор выполняет команды программ. Найди квадратную металлическую рамку «Сокет CPU» в верхней части платы.'
  },
  ram: {
   name:'Оперативная память', socket:'Слот DIMM',
   socketHelp:'Эти длинные разъёмы с защёлками нужны для планок оперативной памяти.',
   hint:'Оперативная память временно хранит данные запущенных программ. Перенеси планку в вертикальный «Слот DIMM» справа от процессора.'
  },
  ssd: {
   name:'SSD M.2', socket:'Разъём M.2',
   socketHelp:'Здесь подключают SSD M.2. Один конец накопителя входит в разъём, другой закрепляется на плате.',
   hint:'SSD хранит файлы даже после выключения компьютера. Найди «Разъём M.2» под процессором, над длинным слотом видеокарты.'
  },
  gpu: {
   name:'Видеокарта', socket:'Слот PCIe ×16',
   socketHelp:'В этой сборке длинный слот PCIe ×16 нужен для видеокарты.',
   hint:'Видеокарта обрабатывает графику. Её ряд контактов вставляется в длинный горизонтальный «Слот PCIe ×16» внизу платы.'
  }
 };
 const dialog = document.createElement('dialog');
 dialog.className = 'ksk-assembly';
 dialog.setAttribute('aria-labelledby', 'assembly-title');
 dialog.innerHTML = `
  <header><h2 id="assembly-title">Собери ПК</h2>
   <button type="button" class="assembly-exit ksk-minigame-exit" aria-label="Выйти из задания"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></header>
  <div class="assembly-objective" aria-live="polite" aria-atomic="true">
   <svg class="assembly-hint-demo" viewBox="0 0 260 116" aria-hidden="true">
    <rect x="8" y="8" width="244" height="100" rx="12" fill="#151821" stroke="#4d465a"/>
    <path d="M125 28H231M125 88H231M182 20V96" stroke="#344448" fill="none"/>
    <rect x="153" y="32" width="58" height="52" rx="5" fill="#292633" stroke="#bba1db" stroke-width="2" stroke-dasharray="5 4"/>
    <path d="M95 58h38m-8-7 8 7-8 7" fill="none" stroke="#bba1db" stroke-width="2"/>
    <g class="assembly-demo-part">
     <rect x="29" y="35" width="44" height="46" rx="5" fill="#777789" stroke="#d8c9eb" stroke-width="2"/>
     <rect x="36" y="42" width="30" height="32" rx="3" fill="#454454"/>
     <path d="M36 31v4m10-4v4m10-4v4m10-4v4M36 81v4m10-4v4m10-4v4m10-4v4" stroke="#c9b885" stroke-width="2"/>
    </g>
    <path class="assembly-demo-cursor" d="M59 65l1 22 6-5 5 10 5-3-5-9 8-1Z" fill="#fff" stroke="#282133" stroke-width="1.5"/>
    <g class="assembly-demo-success"><circle cx="214" cy="32" r="11" fill="#244f43" stroke="#84dfb8"/><path d="M209 32l3 3 6-7" fill="none" stroke="#b7ffe1" stroke-width="2"/></g>
   </svg>
   <div class="assembly-hint-copy"><h3>Как собрать ПК</h3><p class="assembly-guide"></p><p class="assembly-task"></p></div>
  </div>
  <div class="assembly-case" role="group" aria-label="Открытый корпус ПК">
   <div class="assembly-board" role="group" aria-label="Материнская плата">
    ${Object.entries(parts).map(([id, part]) => `<button type="button" data-slot="${id}"><span>${part.socket}</span></button>`).join('')}
   </div>
  </div>
  <div class="assembly-bank" role="group" aria-label="Детали">
   ${['gpu','ssd','cpu','ram'].map(id => `<button type="button" data-part="${id}"><i class="assembly-piece" data-hardware="${id}" aria-hidden="true"></i>${parts[id].name}</button>`).join('')}
  </div>
  <footer><strong class="assembly-count">0 / 4</strong><p role="status">Перетащи деталь в подходящий разъём.</p>
   <button type="button" class="assembly-dismiss" hidden>Скрыть подсказку</button>
   <button type="button" class="assembly-finish" hidden>В лабораторию</button></footer>`;
 const count = dialog.querySelector('.assembly-count');
 const status = dialog.querySelector('[role=status]');
 const finish = dialog.querySelector('.assembly-finish');
 const taskLabel = dialog.querySelector('.assembly-task');
 const taskGuide = dialog.querySelector('.assembly-guide');
 const dismiss = dialog.querySelector('.assembly-dismiss');
 const cards = [...dialog.querySelectorAll('[data-part]')];
 const slots = [...dialog.querySelectorAll('[data-slot]')];
 const partMistakes = new Map();
 let installed = 0, mistakes = 0, dragged = null, keyboardPart = null, closed = false;

 function updateTask(){
  taskLabel.textContent = installed === cards.length ? 'Все детали установлены.' : 'Собери ПК: устанавливай детали в любом порядке.';
  taskGuide.textContent = 'Перетащи деталь в разъём или выбери деталь и нажми на разъём.';
  taskGuide.hidden = installed === cards.length;
 }
 function clearHint(){
  dialog.classList.remove('assembly-show-hint');
  slots.forEach(item=>item.classList.remove('incorrect','assembly-hinted'));
  dismiss.hidden = true;
 }
 function showHint(message){
  dialog.classList.add('assembly-show-hint');
  dismiss.hidden = false;
  status.textContent = message;
 }
 function dismissHint(){
  clearHint();
  status.textContent = '';
  cards.find(card=>!card.disabled)?.focus({preventScroll:true});
 }
 dismiss.onclick = dismissHint;

 function place(card, slot){
  if(!slot || card.disabled || slot.disabled || closed)return;
  const part = parts[card.dataset.part];
  clearHint();
  if(card.dataset.part !== slot.dataset.slot){
   mistakes++;
   const attempts = (partMistakes.get(card.dataset.part) || 0) + 1;
   partMistakes.set(card.dataset.part, attempts);
   showHint(attempts >= 2 ? part.hint : 'Деталь «' + part.name + '» не подходит к этому разъёму. Попробуй другой.');
   slot.classList.add('incorrect');
   if(attempts >= 2)slots.find(item=>item.dataset.slot===card.dataset.part).classList.add('assembly-hinted');
   return;
  }
  card.disabled = slot.disabled = true;
  const {name,socket:connector} = part;
  slot.prepend(card.querySelector('.assembly-piece').cloneNode(true));
  slot.querySelector('span').textContent = '✓ ' + name;
  slot.setAttribute('aria-label', name + ' — установлено в ' + connector);
  count.textContent = ++installed + ' / 4';
  updateTask();
  status.textContent = installed === 4 ? 'ПК собран! Все четыре детали на своих местах.' : 'Верно! ' + name + ' — ' + connector + '.';
  if(installed === 4){finish.hidden = false; finish.focus();}
  else if(keyboardPart)cards.find(card=>!card.disabled)?.focus({preventScroll:true});
 }
 function target(x,y){
  const slot = document.elementFromPoint(x,y)?.closest('[data-slot]');
  return slots.includes(slot) && !slot.disabled ? slot : null;
 }
 function endDrag(){
  if(!dragged)return;
  cancelAnimationFrame(dragged.frame);
  dragged.preview?.remove();
  dragged.card.classList.remove('assembly-dragging');
  slots.forEach(slot=>slot.classList.remove('over'));
  dragged = null;
 }
 function follow(){
  if(!dragged?.preview)return;
  const {x,y} = dragged, bounds = dialog.getBoundingClientRect();
  if(y < bounds.top + 32)dialog.scrollTop -= 7;
  else if(y > bounds.bottom - 32)dialog.scrollTop += 7;
  const over = target(x,y);
  slots.forEach(slot=>slot.classList.toggle('over',slot === over));
  dragged.frame = requestAnimationFrame(follow);
 }
 cards.forEach(card=>{
  card.onpointerdown = event=>{
   if(dragged || !event.isPrimary || event.button !== 0 || card.disabled)return;
   keyboardPart = null;
   card.setPointerCapture(event.pointerId);
   dragged = {id:event.pointerId,card,x:event.clientX,y:event.clientY};
  };
  card.onpointermove = event=>{
   if(dragged?.id !== event.pointerId)return;
   if(!dragged.preview){
    if(Math.hypot(event.clientX-dragged.x,event.clientY-dragged.y)<6)return;
    dragged.preview = document.createElement('span');
    dragged.preview.className = 'assembly-drag';
    dragged.preview.append(card.querySelector('.assembly-piece').cloneNode(true));
    dragged.preview.setAttribute('aria-hidden','true');
    card.classList.add('assembly-dragging');
    dialog.append(dragged.preview);
    dragged.frame = requestAnimationFrame(follow);
   }
   dragged.x = event.clientX;
   dragged.y = event.clientY;
   event.preventDefault();
   dragged.preview.style.left = dragged.x+'px';
   dragged.preview.style.top = dragged.y+'px';
  };
  card.onpointerup = event=>{
   if(dragged?.id !== event.pointerId)return;
   card.suppressSelection=!!dragged.preview;
   const slot = dragged.preview && target(event.clientX,event.clientY);
   endDrag();
   place(card,slot);
  };
  card.onlostpointercapture = card.onpointercancel = event=>{
   if(dragged?.id === event.pointerId)endDrag();
  };
  card.onclick = event=>{
   if(card.suppressSelection){card.suppressSelection=false;return;}
   if(card.disabled)return;
   clearHint();
   cards.forEach(item=>item.setAttribute('aria-pressed',String(item===card)));
   keyboardPart = card;
   status.textContent = 'Выбрано: '+parts[card.dataset.part].name+'. Нажми на подходящий разъём в корпусе.';
   if((partMistakes.get(card.dataset.part) || 0) >= 2){
    showHint(parts[card.dataset.part].hint);
    slots.find(slot=>slot.dataset.slot===card.dataset.part).classList.add('assembly-hinted');
   }
   if(event.detail===0)slots.find(slot=>!slot.disabled)?.focus();
   else if(window.matchMedia('(max-width:760px)').matches)qCaseScroll();
  };
 });
 function qCaseScroll(){dialog.querySelector('.assembly-case').scrollIntoView({block:'center',behavior:'smooth'});}
 slots.forEach(slot=>slot.onclick=event=>{
  if(keyboardPart){place(keyboardPart,slot); keyboardPart=null;cards.forEach(card=>card.setAttribute('aria-pressed','false'));}
 });
 function leave(success=false,confirmed=false){
  if(closed)return;
  endDrag();
  if(success && installed !== 4)return;
  if(!success && confirmed!==true){window.confirmKskMinigameExit(dialog,()=>leave(false,true));return;}
  closed = true;
  dialog.close();
  dialog.remove();
  if(success)done(Math.max(50,200-mistakes*25));
  else cancel();
 }
 dialog.querySelector('.assembly-exit').onclick = ()=>leave();
 finish.onclick = ()=>leave(true);
 dialog.oncancel = event=>{
  event.preventDefault();
  if(!dismiss.hidden)dismissHint();
  else leave();
 };
 dialog.onkeydown = event=>event.stopPropagation();
 updateTask();
 document.body.append(dialog);
 dialog.showModal();
};
