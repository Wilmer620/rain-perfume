const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {chromium}=require('C:/Users/Ara/AppData/Local/npm-cache/_npx/31e32ef8478fbf80/node_modules/playwright');
const sharp=require('C:/Users/Ara/rain-website/node_modules/sharp');
(async()=>{
 const report={products:0,groups:[],originalChanged:[],errors:[]};
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 page.on('pageerror',e=>report.errors.push(e.message));
 await page.route('https://fonts.**/*',r=>r.abort());
 const catalog=JSON.parse(fs.readFileSync('public/assets/catalog.json'));
 const shots=[];
 for(const g of catalog.groups){
   const p=catalog.products.find(p=>p.group===g.id);
   await page.goto('http://127.0.0.1:3002/perfume/'+p.id+'.html',{waitUntil:'domcontentloaded'});
   await page.locator('.detail-enter').click();
   const d=page.locator('dialog[open]');
   await d.locator('.living-bottle').evaluate(i=>i.decode());
   await page.waitForFunction(()=>window.__rainLiving.running);
   await d.locator('.obs-phase').nth(1).click();
   if(await d.locator('.obs-note').innerText()!==p.notes[1])throw Error('note mismatch');
   await d.locator('.obs-controls button').first().click();
   await d.getByRole('button',{name:'瓶盖',exact:true}).click();
   if(!await d.locator('.macro-open').count())throw Error('macro missing');
   await d.locator('.obs-controls button').first().click();
   if(g.id==='sojourn'){await d.getByRole('button',{name:'演示香调'}).click();await page.waitForFunction(()=>document.querySelector('dialog').dataset.phase==='1');await d.getByRole('button',{name:'停止演示'}).click();report.guidedTour=true;}await d.locator('[data-pause]').click();
   if(await page.evaluate(()=>__rainLiving.running))throw Error('pause failed');
   await page.waitForTimeout(420);await d.locator('.scenic-set').evaluate(i=>i.decode());const shot=await d.screenshot();
   shots.push({input:await sharp(shot).resize(560,370,{fit:'contain',background:'#f4ead8'}).png().toBuffer(),left:(shots.length%3)*560,top:Math.floor(shots.length/3)*370});
   await page.keyboard.press('Escape');
   if(await page.evaluate(()=>__rainLiving.running))throw Error('close failed');
   report.groups.push(g.id);
 }
 await sharp({create:{width:1680,height:740,channels:3,background:'#f4ead8'}}).composite(shots).png().toFile('output/playwright/scenes-20261121.png');
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const p of catalog.products.filter(p=>p.group==='world' && !p.collection)){
   await page.goto('http://127.0.0.1:3002/perfume/'+p.id+'.html',{waitUntil:'domcontentloaded'});
   await page.locator('.detail-enter').click();
   const d=page.locator('dialog[open]');await d.locator('.living-bottle').evaluate(i=>i.decode());
   if(await d.locator('.obs-name').innerText()!==p.cn || !await d.locator('.scenic-set').count() || await page.evaluate(()=>__rainLiving.running))throw Error('detail failed '+p.id);
   await page.keyboard.press('Escape');report.products++;
 }
 const original='C:/Users/Ara/Documents/ChatGPT/rain网站';report.historicalFilesMissing=[];
 for(const entry of JSON.parse(fs.readFileSync('docs/original-sha256.json'))){if(!fs.existsSync(path.join(original,entry.path))){report.historicalFilesMissing.push(entry.path);continue;}if(crypto.createHash('sha256').update(fs.readFileSync(path.join(original,entry.path))).digest('hex')!==entry.hash)report.originalChanged.push(entry.path);}
 fs.writeFileSync('output/glass-verification.json',JSON.stringify(report,null,2));console.log(report);
 if(report.errors.length)process.exitCode=1;
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});


