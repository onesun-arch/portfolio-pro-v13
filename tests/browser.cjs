const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const screenshots=path.join(__dirname,'screenshots');fs.mkdirSync(screenshots,{recursive:true});
const baseUrl=process.env.BASE_URL||'http://127.0.0.1:8773/';
(async()=>{
 const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 for(const size of [{width:1920,height:1080},{width:1440,height:1000},{width:768,height:1024},{width:390,height:844},{width:320,height:740}]){
 const page=await b.newPage({viewport:size});let errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(baseUrl,{waitUntil:'domcontentloaded'});
 await page.locator('.stage').waitFor();
 await page.evaluate(async()=>{await document.fonts.load('700 20px Studio Sans','자격증');await document.fonts.ready});
 assert.equal(await page.evaluate(()=>document.fonts.check('700 20px Studio Sans','자격증')),true);
 await page.waitForTimeout(1000);
 assert.equal(await page.evaluate(()=>[...document.querySelectorAll('.stage .float')].every(el=>{const r=el.getBoundingClientRect(),s=el.closest('.stage').getBoundingClientRect();return r.left>=s.left-1&&r.right<=s.right+1&&r.top>=s.top-1&&r.bottom<=s.bottom+1})),true);
 assert.equal(await page.evaluate(()=>[...document.querySelectorAll('#certs .cert,#certs .small')].every(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1})),true);
 assert.equal(await page.locator('.float').count(),6);
 assert.equal(await page.locator('#certs .cert').count(),24);
 assert.ok(await page.locator('#certs').getByText('TOEIC',{exact:false}).count());
 await page.locator('#certFilters button').filter({hasText:'현재 보유'}).click();
 assert.equal(await page.locator('#certs .cert').count(),18);
 assert.ok(await page.locator('#certList').getByText('AI-901',{exact:false}).count());
 if(size.width===390){await page.locator('#certs').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(screenshots,'verified-certificates-390-latest.png'),fullPage:false})}
 await page.locator('#certFilters button').filter({hasText:'전체'}).click();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 for(const key of ['news','study','mcp','api','shorts','business']){
 await page.locator('#hero-'+key).click();assert.equal(await page.locator('#detail').evaluate(e=>e.open),true);await page.locator('#detailContent .primary').click();const target=key==='news'?'news':key==='study'?'planner':'lab';await page.locator('#featureMount #'+target).waitFor({state:'visible'});assert.equal(await page.locator('#detail').evaluate(e=>e.open),true);
 if(target==='lab'){
  const tab={mcp:1,api:0,shorts:2,business:3}[key];await page.locator('#labTabs button').nth(tab).click();const form=page.locator('#labBody form');await form.locator('button').click();if(key==='mcp')await page.waitForFunction(()=>{const t=document.querySelector('#labBody .labresult')?.textContent||'';return t.length>20&&!t.includes('Calling local MCP tool')&&!t.includes('MCP connection failed')},{timeout:10000});const result=await form.locator('.labresult').textContent();assert.ok(result&&result.length>20,'lab result missing for '+key);if(key==='mcp'){assert.match(result,/"text": "20"/);assert.doesNotMatch(result,/simulation/)}
 }
 await page.locator('#featureBack').click();assert.equal(await page.locator('main > #'+target).count(),1);await page.locator('#detailClose').click();

 }
 for(const key of ['news','study','mcp','api','shorts','business']){
 const cover=page.locator('.work-cover.cover-'+key);await cover.click();assert.equal(await page.locator('#detail').evaluate(e=>e.open),true);await page.locator('#detailClose').click();
 }
 await page.locator('#projects').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(screenshots,'v13-projects-'+size.width+'.png')});
 await page.locator('#lang').click();assert.equal(await page.locator('html').getAttribute('lang'),'en');await page.locator('#lang').click();
 await page.locator('#theme').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');await page.locator('#theme').click();
 await page.locator('#diagnose').click();await page.waitForFunction(()=>document.querySelector('#diagStatus').textContent.includes('RSS'));
 assert.equal(errors.length,0,errors.join(';'));
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(screenshots,'v13-'+size.width+'.png')});
 if(size.width===320){const sw=await page.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return Boolean(r.active)});assert.equal(sw,true,'service worker did not become ready');await page.context().setOffline(true);await page.reload({waitUntil:'domcontentloaded'});await page.locator('.stage').waitFor();assert.equal(await page.locator('.stage').count(),1);await page.screenshot({path:path.join(screenshots,'v13-offline-320.png')});await page.context().setOffline(false)}
 console.log('PASS real browser '+size.width+'px: collage links, language, theme, diagnostics, no overflow or JS errors');
 await page.close();
 }
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
