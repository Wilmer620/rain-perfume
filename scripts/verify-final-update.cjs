const fs=require('fs');
const p='scripts/verify-scenes.cjs';let s=fs.readFileSync(p,'utf8').replace("const original='C:/Users/Ara/Documents/ChatGPT/rain网站';","const original='C:/Users/Ara/Documents/ChatGPT/rain网站';report.historicalFilesMissing=[];").replace("if(crypto.createHash('sha256')","if(!fs.existsSync(path.join(original,entry.path))){report.historicalFilesMissing.push(entry.path);continue;}if(crypto.createHash('sha256')");
s=s.replace("await d.locator('[data-pause]').click();","if(g.id==='sojourn'){await d.getByRole('button',{name:'演示香调'}).click();await page.waitForFunction(()=>document.querySelector('dialog').dataset.phase==='1');await d.getByRole('button',{name:'停止演示'}).click();report.guidedTour=true;}await d.locator('[data-pause]').click();");
s=s.replace("const shot=await d.screenshot();","await d.locator('.scenic-set').evaluate(i=>i.decode());const shot=await d.screenshot();");
fs.writeFileSync(p,s);
