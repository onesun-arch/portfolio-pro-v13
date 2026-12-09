const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 for(const size of [{width:1440,height:1000},{width:390,height:844},{width:320,height:740}]){
 const page=await b.newPage({viewport:size});let errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8768/',{waitUntil:'domcontentloaded'});
 await page.locator('.stage').waitFor();
 assert.equal(await page.locator('.float').count(),6);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 for(const key of ['news','study','mcp','api','shorts','business']){
 await page.locator('#hero-'+key).click();assert.equal(await page.locator('#detail').evaluate(e=>e.open),true);await page.locator('#detailContent .primary').click();await page.waitForFunction(()=>!document.querySelector('#detail').open);const target=key==='news'?'news':key==='study'?'planner':'lab';await page.waitForFunction(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=-3&&r.top<innerHeight},target);
 }
 await page.locator('#lang').click();assert.equal(await page.locator('html').getAttribute('lang'),'en');await page.locator('#lang').click();
 await page.locator('#theme').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');await page.locator('#theme').click();
 await page.locator('#diagnose').click();await page.waitForFunction(()=>document.querySelector('#diagStatus').textContent.includes('RSS'));
 assert.equal(errors.length,0,errors.join(';'));
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'/tmp/v8-'+size.width+'.png'});
 console.log('PASS real browser '+size.width+'px: collage links, language, theme, diagnostics, no overflow or JS errors');
 await page.close();
 }
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
