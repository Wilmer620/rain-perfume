async(page)=>{
 await page.reload();await page.waitForFunction(()=>window.__rainLiving);await page.waitForTimeout(1000);
 const link=page.locator('.frag-link[data-living-id=blur]').first();await link.evaluate(e=>window.scrollTo({top:e.getBoundingClientRect().top+scrollY-250,behavior:'instant'}));await page.waitForTimeout(500);const r=await link.boundingBox();await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.waitForTimeout(200);await page.mouse.click(r.x+r.width/2,r.y+r.height/2);await page.waitForTimeout(1600);await page.screenshot({path:'output/playwright/03-sojourn-rain.png'});
 return {open:await page.locator('.rain-observatory').getAttribute('open'),render:await page.evaluate(()=>({renderer:__rainLiving.renderer,running:__rainLiving.running,time:__rainLiving.renderedTime})),notes:await page.locator('.obs-note').textContent()};
}
