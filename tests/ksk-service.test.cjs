// Headless interaction test: production pointer handlers run with an in-memory state probe.
const {test}=require('node:test');const assert=require('node:assert/strict');const vm=require('node:vm');const fs=require('node:fs');
function setup(){const nodes=new Map(),storage=new Map();let dialog,bonus=0,cancelled=0,raf=[];
 class Node{constructor(){this.style={setProperty(){}};this.dataset={};this.classList={toggle(){},add(){},remove(){}};this.events={};this.hidden=false;}querySelector(k){if(!nodes.has(k))nodes.set(k,new Node());return nodes.get(k);}querySelectorAll(k){return Array.from({length:k==='li'||k==='.screw'?4:6},()=>new Node());}setAttribute(){}append(){}addEventListener(k,f){this.events[k]=f;}scrollIntoView(){}showModal(){}close(){}remove(){}setPointerCapture(){}getBoundingClientRect(){return {left:0,top:0};}createSVGPoint(){return {x:0,y:0,matrixTransform(){return this;}};}getScreenCTM(){return {inverse(){return {};}};}}
 const context={window:{},document:{createElement(){return dialog=new Node();},createElementNS(){return new Node();},body:{append(){}}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},performance:{now:()=>0},setTimeout:()=>0,requestAnimationFrame:f=>raf.push(f)};vm.runInNewContext(fs.readFileSync('specialties/ksk/service-art.js','utf8'),context);vm.runInNewContext(fs.readFileSync('specialties/ksk/service.js','utf8').replace('let s=fresh();','let s=fresh();window.testServiceState=()=>s;'),context);context.window.openKskService(n=>bonus+=n,()=>cancelled++);
 const click=(key,value)=>dialog.onclick({target:{closest:sel=>sel===`[data-${key}]`?{dataset:{[key]:value}}:null}}),act=v=>click('act',v),tool=v=>click('tool',v),state=()=>context.window.testServiceState(),svg=dialog.querySelector('.hardware');
 function down(x,y){svg.onpointerdown({clientX:x,clientY:y,pointerId:1,preventDefault(){}});}function move(x,y){svg.onpointermove({clientX:x,clientY:y});}function up(){svg.events.pointerup();}function tap(x,y){down(x,y);up();}function rub(x,y,n=24){down(x,y);for(let i=0;i<n;i++)move(x+(i%2?0:5),y);up();}
 return {acceptExit:()=>dialog.querySelector('.pc-exit-accept').onclick(),cancelExit:()=>dialog.querySelector('.pc-exit-cancel').onclick(),escapeExit:()=>dialog.querySelector('.pc-exit-confirm').events.cancel({preventDefault(){},stopPropagation(){}}),hint:()=>dialog.querySelector('.pc-tutorial').dataset.step,instruction:()=>dialog.querySelector('.pc-instruction').textContent,marker:()=>dialog.querySelector('.pc-guide-marker').innerHTML,state,act,tool,click,tap,rub,finish:()=>{raf.shift()(4000);},bonus:()=>bonus,cancelled:()=>cancelled,storage,context};}
test('complete maintenance, safety gates, all tools and station reward',()=>{const g=setup();g.tool('brush');g.rub(242,160);assert.equal(g.state().dust[0],1);g.act('diagnose');g.click('cause','0');assert.equal(g.state().cause,false);g.act('inspect');g.click('cause','1');assert.equal(g.state().cause,true);g.act('plug');assert.equal(g.state().plug,true);g.act('power');g.tool('brush');g.rub(242,160);assert.equal(g.state().dust[0],1);g.act('plug');g.tool('air');g.rub(242,160);assert.equal(g.state().dust[0],1);g.act('hold');g.rub(242,160);assert.ok(g.state().dust[0]<1);g.tool('brush');for(let i=0;i<60;i++)g.rub(...(i<30?[242+i%6*20,160+Math.floor(i/6)*22]:[120+(i-30)%10*47,320+Math.floor((i-30)/10)*36]));assert.ok(g.state().dust.every(v=>v<=.01));g.tool('hand');g.tap(290,205);assert.equal(g.state().removed,false);g.tap(380,95);assert.equal(g.state().cable,false);g.tool('driver');const screws=[[230,145],[352,145],[230,272],[352,272]];screws.forEach(p=>g.tap(...p));assert.equal(g.state().screws,4);assert.equal(g.hint(),'tool-hand');g.tool('hand');assert.equal(g.hint(),'remove');g.tap(290,205);assert.equal(g.state().removed,true);assert.equal(g.hint(),'tool-cloth');g.tool('paste');g.tap(290,205);assert.equal(g.state().paste,false);g.tool('cloth');assert.equal(g.hint(),'wipe-cpu');g.rub(290,205);assert.equal(g.hint(),'wipe-base');g.rub(430,220);assert.equal(g.hint(),'tool-paste');assert.ok(g.state().cpu<=.01&&g.state().base<=.01);g.tool('paste');assert.equal(g.hint(),'apply');g.tap(290,205);assert.equal(g.state().paste,true);g.tool('hand');g.tap(290,205);assert.equal(g.state().installed,true);assert.equal(g.hint(),'tool-driver');g.act('plug');g.act('power');assert.equal(g.state().on,false);g.act('plug');g.tool('driver');screws.forEach(p=>g.tap(...p));assert.equal(g.state().screws,0);g.tool('hand');g.tap(380,95);assert.equal(g.state().cable,true);g.act('plug');g.act('power');assert.equal(g.state().on,true);g.act('finish');assert.equal(g.bonus(),0);assert.equal(g.hint(),'retest');g.act('diagnose');assert.equal(g.hint(),'testing');g.finish();assert.equal(g.hint(),'success');assert.equal(g.state().verified,true);g.act('finish');assert.equal(g.bonus(),600);assert.equal(g.storage.size,0);});
test('cancel discards partial maintenance for reopening',()=>{const g=setup();g.act('diagnose');g.act('inspect');g.click('cause','1');g.act('power');g.act('plug');g.act('exit');g.acceptExit();assert.equal(g.cancelled(),1);g.context.window.openKskService(()=>{},()=>{});assert.equal(g.state().cause,false);assert.equal(g.state().plug,true);assert.equal(g.state().diagnosed,false);assert.equal(g.storage.size,0);});

test('tutorial follows actions, repeats without advancing, and restarts after exit',()=>{
 const g=setup();assert.equal(g.hint(),'diagnose');const original=g.instruction();g.act('hint');assert.equal(g.instruction(),original);assert.equal(g.state().diagnosed,false);
 g.act('inspect');g.click('cause','1');assert.equal(g.state().cause,false);assert.equal(g.hint(),'diagnose');
 g.act('diagnose');assert.equal(g.hint(),'cause');g.click('cause','1');assert.equal(g.hint(),'off');
 g.act('power');assert.equal(g.hint(),'unplug');g.act('plug');assert.equal(g.hint(),'tool-brush');
 g.tool('air');assert.equal(g.hint(),'hold');g.act('hold');assert.equal(g.hint(),'dust-0');assert.match(g.marker(),/pc-guide-ring/);
 g.rub(242,160);assert.notEqual(g.hint(),'dust-0');const current=g.hint();const before=JSON.stringify(g.state());g.act('hint');assert.equal(g.hint(),current);assert.equal(JSON.stringify(g.state()),before);
 g.act('exit');g.acceptExit();g.context.window.openKskService(()=>{},()=>{});assert.equal(g.hint(),'diagnose');assert.equal(g.state().dust[0],1);
});
test('diagnosis explanation stays until the player inspects the computer',()=>{
 const g=setup();g.act('diagnose');assert.equal(g.hint(),'inspect');assert.match(g.instruction(),/95 \u00b0C/);g.act('hint');assert.equal(g.hint(),'inspect');g.act('inspect');assert.equal(g.hint(),'cause');
});

test('cleaning guide names each button and advances only after cleaning the marked area',()=>{
 const g=setup();
 assert.match(g.instruction(),/Нажми на кнопку «Запустить диагностику»/);
 g.act('diagnose');assert.match(g.instruction(),/«Осмотреть ПК»/);
 g.act('inspect');assert.match(g.instruction(),/«Пыль и термоинтерфейс»/);
 g.click('cause','1');assert.match(g.instruction(),/«Выключить ПК»/);
 g.act('power');assert.match(g.instruction(),/«Отключить питание»/);
 g.act('plug');assert.match(g.instruction(),/«Кисть» в нижней панели/);
 g.tool('brush');assert.equal(g.hint(),'dust-0');assert.match(g.instruction(),/Очищено: 0 из 60/);
 g.tap(242,160);assert.equal(g.hint(),'dust-0');
 g.rub(242,160);assert.notEqual(g.hint(),'dust-0');assert.match(g.instruction(),/Очищено: [1-9]\d* из 60/);
});

test('exit confirmation supports cancel, Escape and accepting exit',()=>{
 const g=setup();g.act('exit');assert.equal(g.cancelled(),0);
 g.cancelExit();assert.equal(g.cancelled(),0);
 g.act('diagnose');assert.equal(g.state().diagnosed,true);
 g.act('exit');g.escapeExit();assert.equal(g.cancelled(),0);
 g.act('exit');g.acceptExit();assert.equal(g.cancelled(),1);
});

test('old saves are deleted and progress is never written',()=>{const g=setup();g.storage.set('sota_ksk_service_v1',JSON.stringify({...g.state(),diagnosed:true,cause:true,plug:false,dust:Array(60).fill(0)}));g.context.window.openKskService(()=>{},()=>{});assert.equal(g.hint(),'diagnose');assert.equal(g.state().cause,false);assert.equal(g.state().plug,true);assert.equal(g.state().dust[0],1);assert.equal(g.storage.size,0);g.act('diagnose');assert.equal(g.storage.size,0);});

test('exit message explains that repair starts over',()=>{
 const source=fs.readFileSync('specialties/ksk/service.js','utf8');
 assert.match(source,/Незавершённый ремонт придётся начать заново/);
 assert.doesNotMatch(source,/Прогресс ремонта сохранится/);
});
