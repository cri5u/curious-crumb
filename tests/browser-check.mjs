import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=resolve('docs'),prefix='/curious-crumb/',types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}const file=resolve(root,u.pathname.slice(prefix.length)||'index.html');if(!file.startsWith(root+'/'))throw Error();res.writeHead(200,{'Content-Type':types[extname(file)]??'text/plain'}).end(await readFile(file))}catch{res.writeHead(404).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+prefix;
let browser;const errors=[],external=[];
try{
 browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,acceptDownloads:true});const p=await ctx.newPage();
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('blob:'))external.push(r.url())});
 let keepEditing=false;p.on('dialog',d=>keepEditing?d.dismiss():d.accept());await p.goto(url);
 await p.getByText('256 foods',{exact:true}).waitFor();
 await p.getByLabel('Search foods').fill('celeriac');await p.getByText('EU allergen: Celery',{exact:true}).waitFor();
 await p.getByLabel('Search foods').fill('hummus');await p.getByText('Check ingredients: Sesame',{exact:true}).waitFor();
 await p.getByLabel('Search foods').fill('dried apricot');await p.getByText('Check ingredients: Sulphites',{exact:true}).waitFor();
 await p.getByLabel('Search foods').fill('');
 await p.getByRole('button',{name:'Allergens',exact:true}).click();
 await p.getByLabel('Allergen group').selectOption('eggs');await p.getByLabel('Mark as tried: Egg',{exact:true}).waitFor();
 assert.equal(await p.getByLabel('Mark as tried: Banana').count(),0);
 await p.getByText('Check ingredients: Eggs',{exact:true}).waitFor();await p.getByRole('button',{name:'All foods',exact:true}).click();
 await p.getByLabel('Search foods').fill('banana');await p.getByLabel('Mark as tried: Banana').click();await p.getByText('Tried 1 time',{exact:true}).waitFor();await p.reload();await p.getByLabel('Search foods').fill('banana');await p.getByText('Tried 1 time',{exact:true}).waitFor();
 await p.getByRole('button',{name:'Banana Tried 1 time'}).click();await p.getByLabel('Record a tasting on').fill('2026-12-24');await p.getByLabel('Notes (optional)').fill('Synthetic note <script>alert(1)</script>');await p.getByRole('button',{name:'Add tasting'}).click();await p.getByText('2026-12-24',{exact:true}).waitFor();await p.getByText('Synthetic note <script>alert(1)</script>',{exact:true}).waitFor();
 await p.getByRole('button',{name:'View adventure',exact:true}).last().click();await p.getByRole('button',{name:'Edit adventure',exact:true}).click();await p.getByLabel('Date',{exact:true}).fill('2026-12-25');await p.getByLabel('Banana notes (optional)').fill('Updated test');await p.getByRole('button',{name:'Save adventure',exact:true}).click();await p.getByText('Updated test',{exact:true}).waitFor();await p.getByRole('button',{name:'Back',exact:true}).click();await p.getByRole('button',{name:'Edit food',exact:true}).click();await p.getByLabel('Food name').fill('Banana test');await p.getByRole('button',{name:'Save',exact:true}).click();await p.getByRole('heading',{name:'🍌 Banana test'}).waitFor();await p.getByLabel('Close dialog').click();
 await p.getByRole('button',{name:'Add food'}).click();
 await p.mouse.click(1,1);assert.equal(await p.locator('#modal').evaluate(d=>d.open),false);
 await p.getByRole('button',{name:'Add food'}).click();await p.getByLabel('Food name').fill('Discard test');keepEditing=true;await p.mouse.click(1,1);assert.equal(await p.getByLabel('Food name').inputValue(),'Discard test');keepEditing=false;await p.keyboard.press('Escape');assert.equal(await p.locator('#modal').evaluate(d=>d.open),false);
 await p.getByRole('button',{name:'Add food'}).click();await p.getByLabel('Food name').fill('Mămăligă');assert.equal(await p.getByLabel('Food icon').locator('option[value=""]').textContent(),'Automatic · 🥣');await p.getByLabel('Food name').fill('Mămăligă test');await p.getByLabel('Food icon').selectOption('custom');await p.getByLabel('Your emoji').fill('🧑‍🍳');await p.getByText('Add allergen labels (optional)',{exact:true}).click();await p.getByLabel('Mustard',{exact:true}).check();await p.getByRole('button',{name:'Add food',exact:true}).last().click();await p.getByText('Recorded allergen: Mustard',{exact:true}).waitFor();await p.getByLabel('Mark as tried: Mămăligă test').click();
 await p.getByRole('button',{name:'History',exact:true}).click();await p.getByText('Mămăligă test',{exact:true}).last().waitFor();await p.getByLabel('Close dialog').click();
 await p.getByLabel('Settings and backup').click();const dl=p.waitForEvent('download');await p.getByRole('button',{name:'Export JSON'}).click();const backup=await dl;const path=await backup.path();const bytes=await readFile(path);const exported=JSON.parse(bytes);assert.equal(exported.records.filter(x=>x.kind==='taste'&&!x.deleted).length,3);assert.deepEqual(exported.records.find(x=>x.name==='Mămăligă test').allergens,['mustard']);assert.equal(exported.records.find(x=>x.name==='Mămăligă test') .emoji,'🧑‍🍳');await p.getByLabel('Restore / merge JSON backup').setInputFiles({name:'test.json',mimeType:'application/json',buffer:bytes});await p.getByText('Imported 0 records.').waitFor();
 await p.getByLabel('Close dialog').click();await p.getByRole('button',{name:/Mămăligă test Tried 1 time/}).click();await p.getByRole('button',{name:'Delete food'}).click();await p.getByText('No matching foods yet.').waitFor();
 await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);await ctx.setOffline(true);await p.reload();await p.getByRole('heading',{name:'The Curious Crumb'}).waitFor();await p.getByLabel('Search foods').fill('banana');await p.getByLabel('Tried again: Banana test').click();await p.reload();await p.getByLabel('Search foods').fill('banana');await p.getByText('Tried 3 times',{exact:true}).waitFor();await ctx.setOffline(false);
 const fresh=await browser.newContext({viewport:{width:320,height:680}});const q=await fresh.newPage();q.on('dialog',d=>d.accept());await q.goto(url);await q.getByLabel('Settings and backup').click();await q.getByLabel('Restore / merge JSON backup').setInputFiles({name:'test.json',mimeType:'application/json',buffer:bytes});await q.getByText('Imported 5 records.').waitFor();await q.getByLabel('Close dialog').click();await q.getByLabel('Search foods').fill('banana');await q.getByText('Tried 2 times',{exact:true}).waitFor();
 await q.getByRole('button',{name:'Banana test Tried 2 times'}).click();await q.getByText('2 recorded tastings',{exact:true}).waitFor();await q.getByText(/First: 2026-12-25 · Last:/).waitFor();await q.getByLabel('Close dialog').click();
 await q.getByLabel('Search foods').fill('');await q.getByRole('button',{name:'Allergens',exact:true}).click();await q.getByLabel('Allergen group').selectOption('mustard');await q.getByText('Recorded allergen: Mustard',{exact:true}).waitFor();await q.getByRole('button',{name:/Mămăligă test Tried 1 time/}).click();await q.getByRole('heading',{name:'🧑‍🍳 Mămăligă test'}).waitFor();await q.getByRole('button',{name:'Edit food',exact:true}).click();assert.equal(await q.getByLabel('Food icon').inputValue(),'custom');assert.equal(await q.getByLabel('Your emoji').inputValue(),'🧑‍🍳');await q.getByLabel('Food icon').selectOption('');await q.getByRole('button',{name:'Save',exact:true}).click();await q.getByRole('heading',{name:'🍽️ Mămăligă test'}).waitFor();await q.getByLabel('Close dialog').click();
 assert.equal(await q.getByLabel('Tried again: Banana test').count(),0);
 await q.getByRole('button',{name:'All foods',exact:true}).click();await q.getByLabel('Search foods').fill('banana');
 assert.equal(await q.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await q.getByLabel('Settings and backup').click();await q.getByLabel('Restore / merge JSON backup').setInputFiles({name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{}')});await q.getByText('Unsupported or invalid Curious Crumb data.').waitFor();await q.getByLabel('Close dialog').click();await q.getByText('Tried 2 times',{exact:true}).waitFor();
 // Simulate data from the previous release, without any allergen property.
 const old=await browser.newContext();await old.addInitScript(()=>{if(!localStorage.getItem('curious-crumb:local:v1'))localStorage.setItem('curious-crumb:local:v1',JSON.stringify({format:'curious-crumb',version:1,records:[{id:'12345678-1234-4234-8234-123456789abc',kind:'taste',foodId:'food:egg',date:'2026-12-20',notes:'Legacy note',deleted:false},{id:'custom:12345678-1234-4234-8234-123456789abc',kind:'food',name:'Celeriac',category:'Vegetables',emoji:'🥕',deleted:false},{id:'12345678-1234-4234-8234-123456789abd',kind:'taste',foodId:'custom:12345678-1234-4234-8234-123456789abc',date:'2026-12-20',notes:'Old custom',deleted:false}]}))});
 const legacy=await old.newPage();await legacy.goto(url);await legacy.getByLabel('Search foods').fill('egg');await legacy.getByLabel('Tried again: Egg').waitFor();await legacy.getByRole('button',{name:/Egg Tried 1 time EU allergen: Eggs/}).click();await legacy.getByText('Legacy note',{exact:true}).waitFor();await legacy.getByText('First: 2026-12-20 · Last: 2026-12-20',{exact:true}).waitFor();
 await legacy.getByLabel('Close dialog').click();await legacy.getByLabel('Search foods').fill('celeriac');
 assert.equal(await legacy.locator('.food').count(),2);
 await legacy.getByRole('button',{name:/Celeriac Tried 1 time/}).click();await legacy.getByText('Old custom',{exact:true}).waitFor();
 await legacy.getByRole('button',{name:'Edit food',exact:true}).click();await legacy.getByLabel('Food icon').selectOption('🍅');await legacy.getByRole('button',{name:'Save',exact:true}).click();
 await legacy.getByRole('heading',{name:'🍅 Celeriac'}).waitFor();await legacy.getByText('Old custom',{exact:true}).waitFor();
 await old.close();

 // New meals: offline creation, dirty dismissal protection, counts, sorting, editing and backup.
 const mealsCtx=await browser.newContext({viewport:{width:320,height:680},isMobile:true,hasTouch:true,acceptDownloads:true});
 const z=await mealsCtx.newPage();z.on('pageerror',e=>errors.push(e.message));z.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('blob:'))external.push(r.url())});
 let discardMeal=false;z.on('dialog',d=>discardMeal?d.dismiss():d.accept());
 await z.goto(url);assert.deepEqual(await z.locator('.summary p').allTextContents(),['FOODS DISCOVERED','FOOD ADVENTURES']);assert.equal(await z.locator('#adventures').textContent(),'0');await z.evaluate(()=>navigator.serviceWorker.ready);await z.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await mealsCtx.setOffline(true);
 await z.getByRole('button',{name:/Log an adventure/}).click();await z.getByLabel('Adventure name (optional)').fill('Test lunch');await z.getByLabel('Date',{exact:true}).fill('2026-12-24');
 await z.getByLabel('Find ingredients').fill('egg');await z.getByLabel('Add ingredient: Egg',{exact:true}).click();
 await z.getByLabel('Egg notes (optional)').fill('Egg note');await z.getByLabel('Find ingredients').fill('carrot');await z.getByLabel('Add ingredient: Carrot',{exact:true}).click();
 await z.getByLabel('Shared adventure notes (optional)').fill('Shared note');await z.getByText('EU allergen: Eggs',{exact:true}).last().waitFor();
 discardMeal=true;await z.getByLabel('Close dialog').click();assert.equal(await z.getByLabel('Adventure name (optional)').inputValue(),'Test lunch');discardMeal=false;
 await z.getByRole('button',{name:'Log adventure',exact:true}).click();assert.equal(await z.locator('#adventures').textContent(),'1');assert.equal(await z.locator('#unique').textContent(),'2');
 await z.reload();assert.equal(await z.locator('#adventures').textContent(),'1');
 await z.getByLabel('Search foods').fill('egg');await z.getByLabel('Tried again: Egg',{exact:true}).click();assert.equal(await z.locator('#adventures').textContent(),'2');
 await z.getByLabel('Search foods').fill('');await z.getByRole('button',{name:'Tried',exact:true}).click();
 const firstFood=()=>z.locator('.food strong').first().textContent();
 await z.getByLabel('Sort foods').selectOption('most');assert.equal(await firstFood(),'Egg');
 await z.getByLabel('Sort foods').selectOption('least');assert.equal(await firstFood(),'Carrot');
 await z.getByLabel('Sort foods').selectOption('recent');assert.equal(await firstFood(),'Egg');
 await z.getByLabel('Sort foods').selectOption('oldest');assert.equal(await firstFood(),'Carrot');
 await z.getByRole('button',{name:'History',exact:true}).click();await z.getByRole('button',{name:/Test lunch/}).click();await z.getByText('Egg note',{exact:true}).waitFor();await z.getByText('Shared note',{exact:true}).waitFor();
 await z.getByRole('button',{name:'Edit adventure',exact:true}).click();await z.getByLabel('Adventure name (optional)').fill('Updated lunch');await z.getByLabel('Date',{exact:true}).fill('2026-12-25');
 await z.getByLabel('Remove ingredient: Carrot').click();await z.getByLabel('Find ingredients').fill('butter');await z.getByLabel('Add ingredient: Butter',{exact:true}).click();
 await z.getByRole('button',{name:'Save adventure',exact:true}).click();await z.getByRole('heading',{name:/Updated lunch/}).waitFor();await z.getByText('EU allergen: Milk',{exact:true}).last().waitFor();
 await z.getByLabel('Close dialog').click();assert.equal(await z.locator('#adventures').textContent(),'2');
 await mealsCtx.setOffline(false);await z.getByLabel('Settings and backup').click();const mdl=z.waitForEvent('download');await z.getByRole('button',{name:'Export JSON'}).click();const mb=await readFile(await (await mdl).path());
 const mdata=JSON.parse(mb);assert.equal(mdata.version,3);assert.equal(mdata.records.filter(r=>r.kind==='meal'&&!r.deleted).length,1);assert.equal(mdata.records.filter(r=>r.kind==='taste'&&r.deleted).length,1);assert.equal(mdata.records.filter(r=>r.kind==='taste'&&!r.deleted).length,3);
 const restoredCtx=await browser.newContext({viewport:{width:320,height:680}});const mz=await restoredCtx.newPage();mz.on('dialog',d=>d.accept());await mz.goto(url);await mz.getByLabel('Settings and backup').click();await mz.getByLabel('Restore / merge JSON backup').setInputFiles({name:'meal.json',mimeType:'application/json',buffer:mb});await mz.getByText(/Imported 5 records/).waitFor();await mz.getByLabel('Close dialog').click();assert.equal(await mz.locator('#adventures').textContent(),'2');
 await mz.getByRole('button',{name:'History',exact:true}).click();await mz.getByRole('button',{name:/Updated lunch/}).click();await mz.getByRole('button',{name:'Split adventure'}).click();assert.equal(await mz.locator('#adventures').textContent(),'3');
 await mz.getByRole('button',{name:'Group existing tastings'}).click();await mz.getByLabel('Date',{exact:true}).selectOption('2026-12-25');await mz.getByRole('checkbox',{name:/Egg · Egg note/}).check();await mz.getByRole('checkbox',{name:/Butter/}).check();await mz.getByLabel('Adventure name (optional)').fill('Regrouped lunch');await mz.getByRole('button',{name:'Group adventure',exact:true}).click();assert.equal(await mz.locator('#adventures').textContent(),'2');
 await mz.getByRole('button',{name:/Regrouped lunch/}).click();await mz.getByRole('button',{name:'Delete adventure'}).click();assert.equal(await mz.locator('#adventures').textContent(),'1');await mz.getByLabel('Close dialog').click();

 // The remaining quick-log adventure uses exactly the same history card and editor.
 await mz.getByRole('button',{name:'History',exact:true}).click();
 assert.equal(await mz.locator('.adventure-card').count(),1);
 await mz.locator('.adventure-card').click();await mz.getByRole('heading',{name:/Egg/}).waitFor();
 await mz.getByRole('button',{name:'Edit adventure',exact:true}).click();
 assert.equal(await mz.getByLabel('Adventure name (optional)').inputValue(),'');
 assert.equal(await mz.getByLabel('Adventure name (optional)').getAttribute('placeholder'),'Egg');
 await mz.getByLabel('Find ingredients').fill('banana');await mz.getByLabel('Add ingredient: Banana',{exact:true}).click();
 assert.equal(await mz.getByLabel('Adventure name (optional)').getAttribute('placeholder'),'Egg & Banana');
 await mz.getByLabel('Adventure name (optional)').fill('Snack test');await mz.getByLabel('Shared adventure notes (optional)').fill('Shared snack');await mz.getByLabel('Banana notes (optional)').fill('Banana note');
 await mz.getByRole('button',{name:'Save adventure',exact:true}).click();await mz.getByRole('heading',{name:/Snack test/}).waitFor();assert.equal(await mz.locator('#adventures').textContent(),'1');
 await mz.getByRole('button',{name:'Edit adventure',exact:true}).click();assert.equal(await mz.getByLabel('Adventure name (optional)').inputValue(),'Snack test');await mz.getByLabel('Adventure name (optional)').fill('');
 await mz.getByLabel('Find ingredients').fill('carrot');await mz.getByLabel('Add ingredient: Carrot',{exact:true}).click();
 assert.equal(await mz.getByLabel('Adventure name (optional)').getAttribute('placeholder'),'Egg, Banana + 1 more');
 await mz.getByRole('button',{name:'Save adventure',exact:true}).click();await mz.getByRole('heading',{name:/Egg, Banana \+ 1 more/}).waitFor();await mz.getByText('Shared snack',{exact:true}).waitFor();await mz.getByText('Banana note',{exact:true}).waitFor();
 await mz.getByRole('button',{name:'Delete adventure'}).click();assert.equal(await mz.locator('#adventures').textContent(),'0');await mz.getByLabel('Close dialog').click();
 assert.equal(await mz.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await restoredCtx.close();await mealsCtx.close();

 // Companion: old quick logs are not confirmations; explicit intake, optional amounts,
 // consecutive steps, paused reminders, offline backup/restore and unchanged adventure counts.
 const ac=await browser.newContext({viewport:{width:320,height:680},isMobile:true,hasTouch:true,acceptDownloads:true});
 const ap=await ac.newPage();ap.on('pageerror',e=>errors.push(e.message));ap.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('blob:'))external.push(r.url())});ap.on('dialog',d=>d.accept());
 await ap.goto(url);
 const dates=await ap.evaluate(()=>{const out=[];for(let i=2;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);out.push([d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'))}return out});
 await ap.getByLabel('Search foods').fill('peanut butter');await ap.getByLabel('Mark as tried: Peanut butter').click();
 await ap.getByRole('button',{name:/Peanut butter Tried 1 time/}).click();
 for(const date of dates.slice(0,2)){await ap.getByLabel('Record a tasting on').fill(date);await ap.getByRole('button',{name:'Add tasting'}).click()}
 await ap.getByLabel('Close dialog').click();assert.equal(await ap.locator('#adventures').textContent(),'3');
 await ap.getByRole('button',{name:/Allergen companion/}).click();await ap.getByLabel('Choose an allergen or specific food').selectOption('peanut');await ap.getByRole('button',{name:'Open tracking'}).click();
 await ap.getByText('No explicit confirmations. Earlier quick logs remain unchanged.').waitFor();
 await ap.getByRole('button',{name:'Start tracking'}).click();await ap.getByLabel('Tracking start date').fill(dates[0]);await ap.locator('#planConsent').check();await ap.getByRole('button',{name:'Save plan'}).click();
 await ap.getByText('0 of 3 consecutive steps explicitly recorded. A missed check-in never advances the schedule.').waitFor();
 for(let i=0;i<3;i++){await ap.getByRole('button',{name:'Confirm an intake'}).click();await ap.locator('#intakeTaste').selectOption({index:3-i});await ap.locator('#intakeConfirm').check();await ap.locator('#intakeStep').check();await ap.getByRole('button',{name:'Save confirmation'}).click();await ap.getByText(new RegExp((i+1)+' of 3 consecutive steps')).waitFor()}
 await ap.getByRole('button',{name:'Review / start maintenance'}).click();await ap.getByLabel('Tracking mode',{exact:true}).selectOption('maintenance');await ap.getByLabel('Optional maintenance check-in interval').selectOption('3');await ap.locator('#planConsent').check();await ap.getByRole('button',{name:'Save plan'}).click();
 await ap.getByText(/Optional check-in every 3 days/).waitFor();await ap.getByRole('button',{name:'Suspected reaction — pause'}).click();await ap.getByText('Reaction safeguard: paused').waitFor();assert.equal(await ap.getByRole('button',{name:'Confirm an intake'}).count(),0);
 await ap.getByLabel('Close dialog').click();assert.equal(await ap.locator('#adventures').textContent(),'3');await ap.getByText('1 paused plan',{exact:true}).waitFor();
 await ap.evaluate(()=>navigator.serviceWorker.ready);await ap.waitForFunction(()=>!!navigator.serviceWorker.controller);await ac.setOffline(true);await ap.reload();await ap.getByText('1 paused plan',{exact:true}).waitFor();
 await ap.getByLabel('Settings and backup').click();const adl=ap.waitForEvent('download');await ap.getByRole('button',{name:'Export JSON'}).click();const ab=await readFile(await (await adl).path());const ad=JSON.parse(ab);assert.equal(ad.records.filter(r=>r.kind==='allergenIntake').length,3);assert.equal(ad.records.find(r=>r.kind==='allergenPlan').phase,'paused');assert.deepEqual(ad.records.filter(r=>r.kind==='allergenIntake').map(r=>r.amount),['½ tsp','1 tsp','3 tsp']);
 const ar=await browser.newContext({viewport:{width:320,height:680}});const arp=await ar.newPage();arp.on('dialog',d=>d.accept());await arp.goto(url);await arp.getByLabel('Settings and backup').click();await arp.getByLabel('Restore / merge JSON backup').setInputFiles({name:'companion.json',mimeType:'application/json',buffer:ab});await arp.getByText('Imported 7 records.').waitFor();await arp.getByLabel('Close dialog').click();await arp.getByText('1 paused plan',{exact:true}).waitFor();assert.equal(await arp.locator('#adventures').textContent(),'3');assert.equal(await arp.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await ar.close();await ac.close();
 await p.getByLabel('Search foods').fill('');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await p.screenshot({path:'/tmp/crumb-v01-mobile.png'});assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('PASS: subpath hosting, quick logging, reload, date/notes/name edits, custom food, history, backup merge and clean restore, deletion, offline reload and logging, malformed restore, 320/360px layout, allergen filters/labels, allergen backup restoration, legacy storage, emoji suggestion/override/reset and backup, tasting summaries, meal creation/edit/group/ungroup/delete, sorting, meal backup/restore, offline meals, two dashboard counters, unified adventure cards and editor, automatic names, promotion of single tastings and adventure counting, allergen confirmation and reaction pause, offline companion backup/restore, no page errors or external requests.');
}finally{await browser?.close();server.close()}
