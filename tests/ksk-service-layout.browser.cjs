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
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/specialties/ksk/index.html`);
  await page.evaluate(()=>{localStorage.removeItem('sota_ksk_service_v1');startGame();crystals.filter(c=>c.stationType<3).forEach(c=>c.done=true);openQuestion(crystals.find(c=>c.stationType===3));});
  await page.waitForFunction(()=>document.querySelector('.pc-case-photo')?.getAttribute('visibility')==='visible');
  assert.equal(await page.locator('.pc-case-fallback').getAttribute('visibility'),'hidden');
  assert.equal(await page.locator('.pc-service > .workshop-sota').count(),0,'guide must not add another workshop grid row');
  assert(await page.locator('.pc-help-card .workshop-sota-face').isVisible());
  await page.locator('.pc-help-card .workshop-sota-avatar').click();
  assert.equal(await page.locator('.pc-help-copy').isVisible(),false);
  await page.locator('.pc-help-card .workshop-sota-avatar').click();
  assert(await page.locator('.pc-help-copy').isVisible());
  const check=async(label)=>{
   const v=await page.locator('.pc-service').evaluate(d=>{
    const fits=e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1};
    return {overflow:d.scrollHeight>d.clientHeight+1||d.scrollWidth>d.clientWidth+1,bad:[...d.querySelectorAll('button,.pc-diagnostic-card,.pc-switches,footer')].filter(e=>e.getBoundingClientRect().width&&!fits(e)).map(e=>e.className||e.textContent),children:[...d.querySelectorAll('.pc-diag,.pc-workbench')].filter(e=>e.scrollHeight>e.clientHeight+1).map(e=>e.className)};
   });assert.deepEqual(v,{overflow:false,bad:[],children:[]},label);
  };
  for(const [width,height] of [[1920,1080],[1366,768],[1280,720]]){await page.setViewportSize({width,height});await check('initial '+width);await page.screenshot({path:path.join(os.tmpdir(),`ksk-service-new-${width}.png`)});}
  await page.setViewportSize({width:1366,height:768});await page.locator('[data-act=diagnose]').click();await check('diagnosed');
  assert.match(await page.locator('.pc-help-title').innerText(),/Осмотри/);
  await page.locator('[data-act=inspect]').click();
  for(const [width,height] of [[1366,768],[1280,720]]){
   await page.setViewportSize({width,height});await check('cause selection '+width);
   assert.equal(await page.locator('.pc-tutorial').isVisible(),false);
   assert(await page.locator('[data-cause="1"]').evaluate(e=>e.classList.contains('pc-guide-target')));
   const space=await page.evaluate(()=>({causeBottom:document.querySelector('.causes').getBoundingClientRect().bottom,toolsTop:document.querySelector('footer').getBoundingClientRect().top}));
   assert(space.causeBottom<=space.toolsTop,'cause choices must stay above tools at '+width+': '+JSON.stringify(space));
  }
  await page.setViewportSize({width:1366,height:768});
  await page.locator('[data-cause="1"]').click();await page.locator('[data-act=power]').click();await page.locator('[data-act=plug]').click();await page.locator('[data-tool=brush]').click();
  const pt=await page.locator('.hardware').evaluate(svg=>{const p=svg.createSVGPoint();p.x=242;p.y=160;return {x:p.matrixTransform(svg.getScreenCTM()).x,y:p.matrixTransform(svg.getScreenCTM()).y};});
  await page.mouse.move(pt.x,pt.y);await page.mouse.down();for(let i=0;i<8;i++)await page.mouse.move(pt.x+(i%2?0:8),pt.y);await page.mouse.up();
  assert(await page.evaluate(()=>Number(document.querySelector('[data-dust="0"]').getAttribute('opacity'))<1));
  for(const width of [390,360]){
   await page.setViewportSize({width,height:844});assert(await page.locator('.pc-service').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
   assert.equal(await page.locator('.pc-tutorial').isVisible(),false);
   assert(await page.locator('.pc-guide-ring').isVisible());
   assert(await page.locator('.pc-guide-arrow').isVisible());
  }
  await page.screenshot({path:path.join(os.tmpdir(),'ksk-service-new-mobile.png')});
  // A failed image must leave a usable case behind the interactive components.
  await page.route('**/service-art/case.png*',route=>route.abort());
  await page.reload();
  await page.evaluate(()=>{startGame();crystals.filter(c=>c.stationType<3).forEach(c=>c.done=true);openQuestion(crystals.find(c=>c.stationType===3));});
  await page.waitForFunction(()=>document.querySelector('.pc-case-fallback')?.getAttribute('visibility')==='visible');
  assert.equal(await page.locator('.pc-case-photo').getAttribute('visibility'),'hidden');
  assert.deepEqual(errors,[]);console.log('PASS: workshop desktop layouts, diagnosis, power controls, native cleaning input, mobile width and case image fallback.');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
