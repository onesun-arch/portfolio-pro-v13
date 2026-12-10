const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const screenshots=path.join(__dirname,'screenshots');fs.mkdirSync(screenshots,{recursive:true});
(async()=>{
 const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 for(const size of [{width:1920,height:1080},{width:1440,height:1000},{width:768,height:1024},{width:390,height:844},{width:320,height:740}]){
 const page=await b.newPage({viewport:size});let errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8772/',{waitUntil:'domcontentloaded'});
 await page.locator('.stage').waitFor();
 await page.evaluate(async()=>{await document.fonts.load('700 20px Studio Sans','자격증');await document.fonts.ready});
 assert.equal(await page.evaluate(()=>document.fonts.check('700 20px Studio Sans','자격증')),true);
 await page.waitForTimeout(1000);
 assert.equal(await page.evaluate(()=>[...document.querySelectorAll('.stage .float')].every(el=>{const r=el.getBoundingClientRect(),s=el.closest('.stage').getBoundingClientRect();return r.left>=s.left-1&&r.right<=s.right+1&&r.top>=s.top-1&&r.bottom<=s.bottom+1})),true);
 assert.equal(await page.evaluate(()=>[...document.querySelectorAll('#certs .cert,#certs > .small')].every(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1})),true);
 assert.equal(await page.locator('.float').count(),6);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 for(const key of ['news','study','mcp','api','shorts','business']){
 await page.locator('#hero-'+key).click();assert.equal(await page.locator('#detail').evaluate(e=>e.open),true);await page.locator('#detailContent .primary').click();const target=key==='news'?'news':key==='study'?'planner':'lab';await page.locator('#featureMount #'+target).waitFor({state:'visible'});assert.equal(await page.locator('#detail').evaluate(e=>e.open),true);await page.locator('#featureBack').click();assert.equal(await page.locator('main > #'+target).count(),1);await page.locator('#detailClose').click();

 }
 for(const key of ['news','study','mcp','api','shorts','business']){
 const cover=page.locator('.work-cover.cover-'+key);await cover.click();assert.equal(await page.locator('#detail').evaluate(e=>e.open),true);await page.locator('#detailClose').click();
 }
 await page.locator('#projects').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(screenshots,'v12-projects-'+size.width+'.png')});
 await page.locator('#lang').click();assert.equal(await page.locator('html').getAttribute('lang'),'en');await page.locator('#lang').click();
 await page.locator('#theme').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');await page.locator('#theme').click();
 await page.locator('#diagnose').click();await page.waitForFunction(()=>document.querySelector('#diagStatus').textContent.includes('RSS'));
 assert.equal(errors.length,0,errors.join(';'));
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(screenshots,'v12-'+size.width+'.png')});
 console.log('PASS real browser '+size.width+'px: collage links, language, theme, diagnostics, no overflow or JS errors');
 await page.close();
 }
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
