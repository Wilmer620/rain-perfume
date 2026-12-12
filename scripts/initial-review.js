async(page)=>{
 await page.waitForFunction(()=>window.__rainLiving);await page.waitForTimeout(2500);await page.screenshot({path:'output/playwright/01-original-home.png'});
 await page.locator('.series-panel.active .frag-grid').evaluate(e=>window.scrollTo({top:e.getBoundingClientRect().top+scrollY-125,behavior:'instant'}));await page.waitForTimeout(1200);await page.screenshot({path:'output/playwright/02-living-cards.png'});
 await page.locator('.frag-link[data-living-id=blur]').first().click();await page.waitForTimeout(1400);await page.screenshot({path:'output/playwright/03-sojourn-rain.png'});
 return {cards:await page.locator('.frag-link[data-living-id]').count(),dialog:await page.locator('.rain-observatory').getAttribute('open'),renderer:await page.evaluate(()=>({kind:__rainLiving.renderer,running:__rainLiving.running,time:__rainLiving.renderedTime,canvas:!!document.querySelector('.rain-observatory canvas')})),body:await page.locator('.obs-note').textContent()};
}
