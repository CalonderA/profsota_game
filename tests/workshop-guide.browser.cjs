const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end();return;}res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');res.end(data);});
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{})});

  for(const spec of ['kip','ts','e','reu','ksk']){
   const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(`http://127.0.0.1:${server.address().port}/specialties/${spec}/index.html`);
   await page.evaluate(()=>startGame());
   assert(await page.locator('#stage > .workshop-sota').isVisible(),spec+' guide');
   await page.locator('#stage > .workshop-sota button').click();
   await page.evaluate(()=>{
    interactStation(crystals[1]);
    if(state!=='playing')throw Error('later station opened through interaction');
    openQuestion(crystals[1]);
    if(state!=='playing')throw Error('later station opened directly');
   });
   assert.equal(await page.locator('.workshop-sota-task').count(),0,'locked station has no task dialog');
   assert.equal(await page.evaluate(()=>WorkshopGuide.isTarget(crystals[0])),true);
   assert.equal(await page.locator('#stage > .workshop-sota p').innerText(),'...');
   await page.locator('#stage > .workshop-sota button').click();
   await page.evaluate(()=>interactStation(crystals[0]));
   assert(await page.locator('.workshop-sota-task').isVisible(),spec+' task');
   assert.equal(await page.locator('#stage > .workshop-sota').getAttribute('data-emotion'),'thinking');
   await page.waitForTimeout(300);
   await page.screenshot({path:os.tmpdir()+'/guide-'+spec+'.png'});
   await page.reload();await page.evaluate(()=>startGame());
   await page.evaluate(spec=>{
    const launcher={e:'startEStation',reu:'startReuStation',ksk:'openKskAssembly'}[spec];
    if(launcher){
     window[launcher]=(...args)=>{window.testComplete=args[spec==='ksk'?0:2];window.testCancel=args[spec==='ksk'?1:3];};
     interactStation(crystals[0]);window.testCancel();
    }else{interactStation(crystals[0]);cancelMinigameEvent();}
   },spec);
   assert.equal(await page.locator('#stage > .workshop-sota').getAttribute('data-emotion'),'sad');
   await page.evaluate(spec=>{
    interactStation(crystals[0]);
    if(spec==='kip'||spec==='ts')closeFloorEvent(true);else window.testComplete(100);
   },spec);
   assert.equal(await page.locator('#stage > .workshop-sota').getAttribute('data-emotion'),'happy');
   assert.match(await page.locator('#stage > .workshop-sota p').innerText(), /Теперь/);
   assert.equal(await page.evaluate(()=>WorkshopGuide.isTarget(crystals[1])),true);
   assert.equal(await page.evaluate(()=>WorkshopGuide.isAvailable(crystals[2])),false);
   await page.evaluate(()=>startGame());
   assert.equal(await page.locator('#stage > .workshop-sota').getAttribute('data-emotion'),'neutral');
   for(let index=0;index<5;index++){
    await page.reload();await page.evaluate(()=>startGame());
    await page.evaluate(({spec,index})=>{
     const launchers={e:['startEStation'],reu:['startReuStation'],ksk:['openKskAssembly','openKskDiagnosis','openKskDisks','openKskService','openKskNetwork']}[spec]||[];
     const originals=launchers.map(name=>window[name]);
     launchers.forEach(name=>{window[name]=(...args)=>{window.testComplete=args[spec==='ksk'?0:2];};});
     for(let previous=0;previous<index;previous++){
      interactStation(crystals[previous]);
      if(spec==='kip'||spec==='ts')closeFloorEvent(true);else window.testComplete(100);
     }
     launchers.forEach((name,i)=>window[name]=originals[i]);
     if(!WorkshopGuide.isTarget(crystals[index]))throw Error('wrong next station');
     if(index<4){
      interactStation(crystals[index+1]);
      if(state!=='playing')throw Error('sequence bypassed');
     }
    },{spec,index});
    await page.evaluate(index=>interactStation(crystals[index]),index);
    assert(await page.locator('.workshop-sota-task:visible').isVisible(),spec+' station '+index+' has a guide task');
    if(index===4) {
     await page.evaluate(()=>{
      if(currentSpec==='kip'||currentSpec==='ts')closeFloorEvent(true);
      else {crystals[4].done=true;WorkshopGuide.success(crystals[4]);}
     });
     assert.equal(await page.evaluate(()=>crystals.every(c=>c.done)),true);
     assert.equal(await page.evaluate(()=>crystals.some(c=>WorkshopGuide.isTarget(c))),false);
    }
   }
   assert.deepEqual(errors,[],spec+' errors');
   console.log('PASS '+spec+': guide, task, collapse, cancel, success, restart');await page.close();
  }
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
