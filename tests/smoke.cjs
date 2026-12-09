const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync('index.html','utf8'),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class El{
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.style={};this.attrs={};this._text='';this.value='';this.open=false;this.hidden=false;}
 append(...nodes){for(let n of nodes){n.parentElement=this;this.children.push(n)}}
 replaceChildren(){this.children=[];this._text=''}
 set textContent(v){this._text=String(v);this.children=[]}
 get textContent(){return this._text+this.children.map(x=>x.textContent).join('')}
 setAttribute(k,v){this.attrs[k]=String(v)}
 addEventListener(k,fn){this['on'+k]=fn}
 showModal(){this.open=true} close(){this.open=false} scrollIntoView(){this.scrolled=true} click(){this.onclick?.()}
}
const ids={};for(const m of html.matchAll(/id="([^"]+)"/g))ids[m[1]]=new El('div');
ids.progressFill.parentElement=new El('div');
const translated=[...html.matchAll(/data-t="([^"]+)"/g)].map(m=>{const e=new El('span');e.dataset.t=m[1];return e});
const storage=new Map(), opened=[], listeners={};
const ctx=vm.createContext({document:{getElementById:id=>ids[id],createElement:t=>new El(t),querySelectorAll:()=>translated,documentElement:new El('html')},window:{open:(...args)=>opened.push(args),addEventListener:(k,f)=>listeners[k]=f},navigator:{},location:{protocol:'file:'},URL,Blob,Date,Math,console,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},setTimeout,crypto:require('crypto').webcrypto});
vm.runInContext(script,ctx);
const run=s=>vm.runInContext(s,ctx), check=(name,fn)=>{fn();console.log('PASS '+name)};
const submit=id=>ids[id].onsubmit({preventDefault(){}});
check('gallery previous and next controls',()=>{let offsets=[];ids.cards.clientWidth=375;ids.cards.scrollBy=x=>offsets.push(x.left);ids.next.click();ids.prev.click();assert.deepEqual(offsets,[255,-255])});
check('all collage tiles open the corresponding project',()=>{for(const key of ['news','study','mcp','api','shorts','business']){ids['hero-'+key].onclick({preventDefault(){}});assert.equal(ids.detail.open,true);assert.equal(run('opened[0]'),key);ids.detail.close()}});
check('initial 6 projects and 6 certifications',()=>{assert.equal(ids.cards.children.length,6);assert.equal(ids.certList.children.length,6)});
check('all translation keys present',()=>{for(const x of translated)assert.notEqual(x.textContent,'undefined');ids.lang.click();assert.equal(ctx.document.documentElement.lang,'en');assert.equal(storage.get('ht-lang'),'en');for(const x of translated)assert.notEqual(x.textContent,'undefined');ids.lang.click()});
check('project search and no results',()=>{ids.search.value='MCP';ids.search.oninput();assert.equal(ids.cards.children.length,1);ids.search.value='zzzzzz';ids.search.oninput();assert.equal(ids.cards.children.length,0);ids.search.value='';ids.search.oninput()});
check('category filter and certificate status filter',()=>{ids.filters.children[2].click();assert.equal(ids.cards.children.length,1);ids.filters.children[0].click();ids.certFilters.children[1].click();assert.equal(ids.certList.children.length,3);ids.certFilters.children[2].click();assert.equal(ids.certList.children.length,3);ids.certFilters.children[0].click()});
check('project modal, existing links, and local feature route',()=>{ids.cards.children[1].children.at(-1).click();assert.equal(ids.detail.open,true);let links=ids.detailContent.children.at(-1);assert.equal(links.children.filter(a=>a.tagName==='a').length,2);links.children.at(-1).click();assert.equal(ids.detail.open,false);assert.equal(ids.planner.scrolled,true)});
check('news search URL',()=>{ids.query.value='salmon AI';submit('newsForm');assert.match(ids.externalNews.href,/salmon%20AI/);assert.equal(opened.length,0);assert.match(ids.feedStatus.textContent,/스냅샷/)});
check('snapshot search and save',()=>{ids.query.value='Tassal';submit('newsForm');assert.equal(ids.feed.children.length,2);const row=ids.feed.children[0];row.children[3].children[3].click();assert.match(row.children[4].textContent,/Tassal/);row.children[3].children[2].click();assert.equal(ids.saved.children.length,1);ids.saved.children[0].children[1].click();ids.query.value='Australia';submit('newsForm');assert.equal(ids.feed.children.length,3)});
check('bookmarks save, duplicate, malformed URL, deletion',()=>{ids.url.value='https://example.com/news';submit('bookmark');assert.equal(ids.saved.children.length,1);ids.url.value='https://example.com/news';submit('bookmark');assert.equal(ids.saved.children.length,1);ids.url.value='javascript:alert(1)';submit('bookmark');assert.match(ids.notice.textContent,/http/);ids.saved.children[0].children[1].click();assert.equal(ids.saved.children.length,0)});
check('theme preference persisted',()=>{ids.theme.click();assert.equal(ctx.document.documentElement.dataset.theme,'dark');assert.equal(storage.get('ht-studio-v4-theme'),'"dark"');ids.theme.click()});
check('task add, persist, complete, remove',()=>{ids.taskName.value='영어 학습';ids.taskDate.value='2026-12-10';submit('taskForm');assert.equal(ids.taskList.children.length,1);assert.match(storage.get('ht-studio-tasks'),/영어 학습/);let c=ids.taskList.children[0].children[0];c.checked=true;c.onchange();assert.equal(ids.progressFill.style.width,'100%');ids.taskList.children[0].children[2].click();assert.equal(ids.progressFill.style.width,'0%')});
check('lab arithmetic, MCP, outline, score',()=>{assert.match(run("labDefs.water.calc({volume:500,percent:20})"),/100 L/);assert.equal(JSON.parse(run("labDefs.mcp.calc({tool:'sum',a:12,b:8})")).response.result.content[0].text,'20');assert.match(run("labDefs.media.calc({topic:'test',length:30})"),/24–30s/);assert.match(run("labDefs.site.calc({demand:70,access:80,cost:60})"),/71.0/)});
check('water form rejects invalid range and calculates',()=>{ids.labTabs.children[0].click();let f=ids.labBody.children[1],fields=f.children[0],out=f.children[2];let a=fields.children[0].children[0],b=fields.children[1].children[0];a.value='500';b.value='101';f.onsubmit({preventDefault(){}});assert.match(out.textContent,/확인/);b.value='20';f.onsubmit({preventDefault(){}});assert.match(out.textContent,/100 L/)});
check('manifest and cache assets exist',()=>{let m=JSON.parse(fs.readFileSync('manifest.webmanifest'));m.icons.forEach(i=>assert.ok(fs.existsSync(i.src)));assert.match(fs.readFileSync('sw.js','utf8'),/portfolio-studio-v7/);assert.match(html,/@media\(max-width:720px\)/);assert.match(html,/min-height:44px/)});
(async()=>{check('safe import validation',()=>{assert.equal(run("validTask({id:'x',name:'a',date:'2026-12-10',done:false})"),true);assert.equal(run("safeUrl('javascript:alert(1)')"),null)});await ids.importState.onchange({target:{files:[{size:200,text:async()=>JSON.stringify({version:1,tasks:[{id:'x',name:'imported',date:'2026-12-10',done:false}],books:['https://example.com/a']})}],value:'x'}});check('record import merges tasks and bookmarks',()=>{assert.equal(ids.taskList.children.length,1);assert.equal(ids.saved.children.length,1)});console.log('ALL PASSED (DOM simulation, not a browser)')})().catch(e=>{console.error(e);process.exitCode=1});
