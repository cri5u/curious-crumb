import {TARGETS,SOURCES,planId,intakeId,targetForFood,planFor,confirmedIntakes,introductionProgress,reminder,reminderFeed,plusDays,newExposureRecords} from './companion.js';
import {catalogue,groups,EMOJI_OPTIONS,suggestIcon,validEmoji} from './catalogue.js';
import {ALLERGENS,allergenInfo,tastingSummary} from './allergens.js';
import {KEY,blank,validate,update,exportData,merge,visibleFoods,allTastes,localDate,validDate,allAdventures,adventureCount,adventureForTaste,adventureName,mealForTaste,mealTastes,saveAdventure,groupTastings,removeAdventure,removeMeal,removeTastings,tastingStats,sortFoods} from './model.js';
const $=s=>document.querySelector(s);
let data=blank(),filter='all',category='',allergenKind='',search='',sortMode='az',toastTimer,blocked=false;
function status(t){$('#status').textContent=t}
function say(t){const feedback=$('#modalFeedback');if($('#modal').open&&feedback){feedback.textContent=t;return}$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3700)}
function read(){try{const raw=localStorage.getItem(KEY);data=raw?validate(JSON.parse(raw),catalogue):blank();blocked=false;status('Saved on this device only')}catch{blocked=true;status('Storage could not be read. Do not clear browser data.');}}
function commit(next){if(blocked){say('Storage is unavailable. Nothing was changed.');return false}try{localStorage.setItem(KEY,JSON.stringify(next));data=next;render();return true}catch{say('Unable to save. Nothing was changed.');return false}}
function mutate(changes){read();if(blocked)return false;try{return commit(update(data,changes,catalogue))}catch(e){say(e.message);return false}}
function transact(fn){read();if(blocked)return false;try{return commit(fn(data))}catch(e){say(e.message);return false}}
function el(tag,props={},...children){const e=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(k==='class')e.className=v;else if(k==='on')e.addEventListener('click',v);else if(k==='text')e.textContent=v;else e.setAttribute(k,v)}e.append(...children);return e}
const button=(text,on,cls='')=>el('button',{type:'button',text,on,class:cls});
const label=(text,id)=>el('label',{text,for:id});
let baseline='',outsideDown=false;
const snapshot=()=>JSON.stringify([...$('#modalContent').querySelectorAll('input:not([type=file]):not([data-transient]),select,textarea')].map(e=>e.type==='checkbox'?e.checked:e.value));
function allowDiscard(){return snapshot()===baseline||confirm('Discard unsaved changes? Select Cancel to keep editing.');}
function dismiss(){if(allowDiscard())close()}
function dialog(title,...children){const d=$('#modal');$('#modalContent').replaceChildren(el('div',{class:'dialog-heading'},el('h2',{text:title,id:'dialogTitle'}),button('×',dismiss,'close-dialog')),...children,el('p',{id:'modalFeedback',role:'status','aria-live':'polite',class:'modal-feedback'}));$('#modalContent .close-dialog').setAttribute('aria-label','Close dialog');d.setAttribute('aria-labelledby','dialogTitle');baseline=snapshot();if(!d.open)d.showModal()}
function close(){$('#modal').close()}
const modal=$('#modal');
const outside=e=>{const b=modal.getBoundingClientRect();return e.target===modal&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)};
modal.addEventListener('pointerdown',e=>{outsideDown=outside(e)});
modal.addEventListener('click',e=>{if(outsideDown&&outside(e))dismiss();outsideDown=false});
modal.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
const foods=()=>visibleFoods(data,catalogue),tastes=id=>allTastes(data).filter(t=>!id||id===t.foodId);
const lookup=id=>foods().find(f=>f.id===id);
function fireworks(){const stage=$('#confetti');if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;stage.replaceChildren();for(let i=0;i<32;i++){const e=el('i',{class:'confetti-dot'});e.style.setProperty('--x',Math.random()*100+'%');e.style.setProperty('--c',['#789b5b','#d8a44b','#bd6a55','#729c9b'][i%4]);e.style.setProperty('--d',Math.random()*.25+'s');e.style.setProperty('--drift',(Math.random()-.5)*140+'px');stage.append(e)}setTimeout(()=>stage.replaceChildren(),1500)}
function withExposures(before,after){const linked=newExposureRecords(before,after,localDate());return linked.length?update(after,linked,catalogue):after}
function log(food,date=localDate(),notes=''){const first=tastes(food.id).length===0;if(transact(s=>withExposures(s,update(s,[{id:crypto.randomUUID(),kind:'taste',foodId:food.id,date,notes,deleted:false}],catalogue)))){if(first)fireworks();say(first?'A new little first! 🎉':'Adventure recorded ✓');return true}return false}
function allergenBadges(f){return allergenInfo(f).map(a=>el('span',{class:'allergen-badge '+(a.type==='check'?'conditional':''),text:(a.type==='check'?'Check ingredients: ':a.type==='recorded'?'Recorded allergen: ':'EU allergen: ')+a.label}))}
function render(){
 const all=foods(),ts=tastes(),stats=tastingStats(ts),counts=new Map([...stats].map(([id,s])=>[id,s.count]));
 renderCompanion();$('#unique').textContent=counts.size;$('#adventures').textContent=adventureCount(data);
 const cat=$('#category'),categories=[...new Set(all.map(f=>f.category))].sort();cat.replaceChildren(el('option',{value:'',text:'All categories'}),...categories.map(c=>el('option',{value:c,text:c})));if(!categories.includes(category))category='';cat.value=category;
 $('#allergenKind').hidden=filter!=='allergens';$('#allergenNotice').hidden=filter!=='allergens';
 const subset=sortFoods(all.filter(f=>(!category||f.category===category)&&f.name.toLowerCase().includes(search)&&(filter==='all'||(filter==='allergens'?allergenInfo(f).some(a=>!allergenKind||a.key===allergenKind):filter==='tried'?counts.has(f.id):!counts.has(f.id)))),stats,sortMode);
 $('#count').textContent=subset.length+' foods';$('#listTitle').textContent=filter==='tried'?'Little firsts':filter==='new'?'Yet to try':filter==='allergens'?'Allergen-labelled foods':'The food list';
 const list=$('#foods');list.replaceChildren();for(const f of subset){const n=counts.get(f.id)||0;const b=button(n?'Tried again':'Mark as tried',()=>log(f),'taste-button '+(n?'again':'primary'));b.disabled=blocked;b.setAttribute('aria-label',(n?'Tried again: ':'Mark as tried: ')+f.name);
 const ident=button('',()=>foodHistory(f.id),'identity');ident.append(el('span',{class:'emoji',text:f.icon,'aria-hidden':'true'}),el('span',{},el('strong',{text:f.name}),el('small',{text:n?'Tried '+n+(n===1?' time':' times'):f.category}),...allergenBadges(f)));list.append(el('article',{class:'food'},ident,b))}
 if(!subset.length)list.append(el('p',{class:'empty',text:'No matching foods yet.'}));$('#newFood').disabled=blocked;$('#logMeal').disabled=blocked;
}
function dateInput(id,value=localDate()){return el('input',{id,type:'date',value,max:localDate(),required:''})}
function notesInput(id,value=''){const t=el('textarea',{id,maxlength:'2000',rows:'3',placeholder:'Anything you want to remember…'});t.value=value;return t}
function checkDate(date){if(!validDate(date)||date>localDate()){say('Choose a valid date, up to today.');return false}return true}
const titleFor=(a,ts=mealTastes(data,a))=>adventureName(a.name,ts.map(t=>lookup(t.foodId)?.name??'Unknown food'));
const iconsFor=ts=>ts.slice(0,3).map(t=>lookup(t.foodId)?.icon??'🍽️').join(' ');
function row(t,onBack){
 const a=adventureForTaste(data,t.id);
 return el('div',{class:'history'},el('div',{class:'history-detail'},el('span',{text:t.date}),...(t.notes?[el('p',{class:'note',text:t.notes})]:[]),...(a?[el('small',{class:'meal-linked',text:titleFor(a)})]:[])),...(a?[button('View adventure',()=>adventureDetails(a.id,onBack))]:[]));
}
function foodHistory(id){const f=lookup(id);if(!f){close();return}const rows=tastes(id),date=dateInput('tasteDate'),notes=notesInput('tasteNotes'),summary=tastingSummary(rows);
 dialog(f.icon+' '+f.name,...(allergenInfo(f).length?[el('div',{class:'allergen-detail'},...allergenBadges(f),el('p',{text:'Labels are based on the catalogue item or your notes. Check actual ingredients; tasting does not establish tolerance.'}))]:[]),el('div',{class:'tasting-summary'},el('strong',{text:summary.count+' recorded tasting'+(summary.count===1?'':'s')}),el('small',{text:summary.first?'First: '+summary.first+' · Last: '+summary.last:'No tastings recorded yet'})),el('div',{class:'actions'},button('Edit food',()=>foodEditor(f)),...(f.id.startsWith('custom:')?[button('Delete food',()=>{if(confirm('Delete this food and all '+rows.length+' of its tastings?')&&transact(s=>removeTastings(s,rows.map(t=>t.id),catalogue,[{...f,kind:'food',deleted:true}]))){close();say('Food removed.')}},'danger')]:[])),label('Record a tasting on','tasteDate'),date,label('Notes (optional)','tasteNotes'),notes,el('div',{class:'actions'},button('Add tasting',()=>{if(checkDate(date.value)&&log(f,date.value,notes.value.trim()))foodHistory(id)},'primary')),el('h3',{text:'History · '+rows.length}),...rows.map(t=>row(t,()=>foodHistory(id))),...(!rows.length?[el('p',{text:'No tastings yet.'})]:[]))}
function globalHistory(){
 const entries=allAdventures(data);
 dialog('Adventure history',el('p',{text:entries.length+' food adventure'+(entries.length===1?'':'s')}),
 el('div',{class:'actions'},button('Group existing tastings',groupEditor)),
 ...entries.map(a=>{const ts=mealTastes(data,a);return el('div',{class:'history history-meal'},el('button',{type:'button',class:'adventure-card',on:()=>adventureDetails(a.id,globalHistory)},el('span',{class:'adventure-icons','aria-hidden':'true',text:iconsFor(ts)}),el('span',{class:'adventure-card-text'},el('strong',{text:titleFor(a,ts)}),el('small',{text:a.date+' · '+ts.length+' ingredient'+(ts.length===1?'':'s')})),el('span',{class:'adventure-chevron','aria-hidden':'true',text:'›'})))}),
 ...(!entries.length?[el('p',{text:'Your adventures will appear here.'})]:[]));
}
function mealAllergens(ingredients){
 const tags=new Map(),rank={check:0,catalogue:1,recorded:2};
 for(const f of ingredients)for(const a of allergenInfo(f))if(!tags.has(a.key)||rank[a.type]>rank[tags.get(a.key).type])tags.set(a.key,a);
 return [...tags.values()].map(a=>el('span',{class:'allergen-badge '+(a.type==='check'?'conditional':''),text:(a.type==='check'?'Check ingredients: ':a.type==='recorded'?'Recorded allergen: ':'EU allergen: ')+a.label}));
}
function adventureDetails(id,back=globalHistory){
 const m=allAdventures(data).find(x=>x.id===id);if(!m){back();return}
 const ts=mealTastes(data,m);
 dialog(iconsFor(ts)+' '+titleFor(m,ts),el('p',{text:m.date+' · '+ts.length+' ingredient'+(ts.length===1?'':'s')}),
 el('div',{class:'meal-summary'},...mealAllergens(ts.map(t=>lookup(t.foodId)))),el('p',{class:'meal-subtitle',text:'Ingredient labels are reminders, not proof of tolerance or safety.'}),
 ...(m.notes?[el('p',{class:'meal-note',text:m.notes})]:[]),
 ...ts.map(t=>{const f=lookup(t.foodId);return el('div',{class:'meal-ingredient'},el('strong',{text:(f?.icon??'🍽️')+' '+(f?.name??'Unknown food')}),...(t.notes?[el('p',{class:'meal-note',text:t.notes})]:[]),...targetForFood(t.foodId).map(k=>{const intake=confirmedIntakes(data,k,localDate()).find(r=>r.tasteId===t.id);return button(intake?'Allergen logged'+(intake.amount?' · '+intake.amount:''):'Allergen tracking: '+TARGETS[k].name,()=>openCompanion(()=>planFor(data,k)?.phase==='paused'?companionDetail(k):planFor(data,k)?intakeEditor(k,t.id):companionDetail(k)),'intake-link')}))}),
 el('div',{class:'actions'},button('Back',back),button('Edit adventure',()=>adventureEditor(m,back),'primary')),
 el('div',{class:'actions'},...(ts.length>1?[button('Split adventure',()=>{if(confirm('Split into separate adventures? All ingredient tastings and their notes will stay. Shared name and notes will be removed.')&&transact(s=>removeMeal(s,id,catalogue,true))){back();say('Adventure split.')}})]:[]),
 button('Delete adventure',()=>{if(confirm('Delete this adventure and its '+ts.length+' ingredient tasting'+(ts.length===1?'':'s')+'?')&&transact(s=>removeAdventure(s,id,catalogue))){back();say('Adventure removed.')}},'danger')));
}
function adventureEditor(meal=null,back=()=>close()){
 const previous=meal?mealTastes(data,meal):[],selected=new Map(previous.map(t=>[t.foodId,{foodId:t.foodId,tasteId:t.id,notes:t.notes}])),removed=new Map();
 const name=el('input',{id:'mealName',maxlength:'100',placeholder:'Automatic name'});name.value=meal?.name??'';
 const date=dateInput('mealDate',meal?.date??localDate()),notes=notesInput('mealNotes',meal?.notes??'');
 const searchBox=el('input',{id:'ingredientSearch',type:'search',placeholder:'Find an ingredient…','data-transient':''}),picker=el('div',{class:'meal-picker'}),chosen=el('div',{class:'meal-selected'}),summary=el('div',{class:'meal-summary'}),counter=el('p',{class:'meal-subtitle','aria-live':'polite'}),marker=el('input',{type:'hidden'});
 const available=foods().sort((a,b)=>a.name.localeCompare(b.name));
 function refreshPicker(){
  const q=searchBox.value.trim().toLowerCase(),matches=available.filter(f=>!selected.has(f.id)&&f.name.toLowerCase().includes(q));
  picker.replaceChildren(...matches.slice(0,30).map(f=>{const b=button(f.icon+' '+f.name,()=>{selected.set(f.id,removed.get(f.id)??{foodId:f.id,notes:''});removed.delete(f.id);searchBox.value='';refresh();searchBox.focus()});b.setAttribute('aria-label','Add ingredient: '+f.name);return b}),...(!matches.length?[el('p',{text:'No matching ingredients.'})]:[]));
 }
 function refresh(){
  marker.value=JSON.stringify([...selected.keys()]);
  chosen.replaceChildren(...[...selected.values()].map((t,i)=>{
   const f=available.find(x=>x.id===t.foodId),noteId='ingredientNote'+i,n=notesInput(noteId,t.notes);n.rows=1;n.addEventListener('input',()=>{t.notes=n.value;});
   const remove=button('Remove',()=>{removed.set(t.foodId,t);selected.delete(t.foodId);refresh()});remove.setAttribute('aria-label','Remove ingredient: '+f.name);
   return el('div',{class:'meal-ingredient'},el('div',{class:'ingredient-head'},el('strong',{text:f.icon+' '+f.name}),remove),label(f.name+' notes (optional)',noteId),n);
  }));
  counter.textContent=selected.size+' ingredient'+(selected.size===1?'':'s');
  name.placeholder=adventureName('',[...selected.keys()].map(id=>available.find(f=>f.id===id).name));
  summary.replaceChildren(...mealAllergens([...selected.keys()].map(id=>available.find(f=>f.id===id))));
  refreshPicker();
 }
 searchBox.addEventListener('input',refreshPicker);refresh();
 dialog(meal?'Edit adventure':'Log an adventure',label('Adventure name (optional)','mealName'),name,label('Date','mealDate'),date,
 label('Find ingredients','ingredientSearch'),searchBox,picker,counter,marker,chosen,summary,
 label('Shared adventure notes (optional)','mealNotes'),notes,el('div',{class:'actions'},
 button('Cancel',()=>{if(allowDiscard())meal?adventureDetails(meal.id,back):back()}),
 button(meal?'Save adventure':'Log adventure',()=>{
  if(!checkDate(date.value))return;if(!selected.size)return say('Select at least one ingredient.');
  if(meal&&previous.some(t=>!selected.has(t.foodId))&&!confirm('Remove the deselected ingredient tastings from this adventure and their food histories?'))return;
  const first=[...selected.keys()].some(id=>!tastes(id).length);
  let savedId;
  if(transact(s=>{const result=saveAdventure(s,{id:meal?.id,date:date.value,name:name.value.trim(),notes:notes.value,ingredients:[...selected.values()]},catalogue);savedId=result.id;return withExposures(s,result.data)})){
   if(meal)adventureDetails(savedId,back);else{close();if(first)fireworks()}say(meal?'Adventure updated ✓':'Adventure recorded ✓');
  }
 },'primary')));
}
function groupEditor(){
 const ungrouped=tastes().filter(t=>!mealForTaste(data,t.id)),days=[...new Set(ungrouped.map(t=>t.date))];
 if(!days.length){say('No ungrouped tastings yet.');return}
 const date=el('select',{id:'groupDate'},...days.map(d=>el('option',{value:d,text:d}))),name=el('input',{id:'groupName',maxlength:'100',placeholder:'Automatic name'}),notes=notesInput('groupNotes'),list=el('div',{class:'group-list'});
 let selections=[];
 const updateName=()=>{name.placeholder=adventureName('',selections.filter(x=>x.box.checked).map(x=>lookup(x.t.foodId)?.name??'Unknown food'))};
 function refresh(){
  selections=ungrouped.filter(t=>t.date===date.value).map((t,i)=>{
   const f=lookup(t.foodId),box=el('input',{type:'checkbox',id:'groupTaste'+i,value:t.id}),span=el('span',{text:(f?.icon??'')+' '+(f?.name??'Unknown food')+(t.notes?' · '+t.notes:'')});
   box.addEventListener('change',()=>{if(box.checked)for(const other of selections)if(other.t.foodId===t.foodId&&other.t.id!==t.id)other.box.checked=false;updateName()});
   return {t,box,view:el('label',{class:'group-choice'},box,span)};
  });list.replaceChildren(...selections.map(x=>x.view));updateName();
 }
 date.addEventListener('change',refresh);refresh();
 dialog('Group existing tastings',el('p',{text:'Choose tastings that actually belonged to the same adventure. No dates or ingredients are guessed.'}),label('Date','groupDate'),date,list,label('Adventure name (optional)','groupName'),name,label('Shared adventure notes (optional)','groupNotes'),notes,el('div',{class:'actions'},button('Cancel',()=>{if(allowDiscard())globalHistory()}),button('Group adventure',()=>{if(transact(s=>groupTastings(s,selections.filter(x=>x.box.checked).map(x=>x.t.id),{date:date.value,name:name.value.trim(),notes:notes.value.trim()},catalogue))){globalHistory();say('Adventure grouped ✓')}},'primary')));
}
function foodEditor(f){const name=el('input',{id:'foodName',maxlength:'100',placeholder:'e.g. Mămăligă'});name.value=f?.name??'';const categories=[...new Set([...groups.map(g=>g[0]),...foods().map(x=>x.category)])];const cat=el('select',{id:'foodCategory'},...categories.map(c=>el('option',{value:c,text:c})));cat.value=f?.category??'Other';
 const automatic=el('option',{value:''});
 const icon=el('select',{id:'foodEmoji'},automatic,...Object.entries(EMOJI_OPTIONS).map(([value,text])=>el('option',{value,text:value+' '+text})));
 const customOption=el('option',{value:'custom',text:'Custom emoji…'});icon.append(customOption);
 const custom=el('input',{id:'customEmoji',maxlength:'64',placeholder:'Type or paste one emoji'});
 const customLabel=label('Your emoji','customEmoji');
 const existing=f?.emoji??'';
 icon.value=existing&&!Object.hasOwn(EMOJI_OPTIONS,existing)?'custom':existing;
 custom.value=icon.value==='custom'?existing:'';
 const showCustom=()=>{custom.hidden=customLabel.hidden=icon.value!=='custom';customLabel.style.display=custom.hidden?'none':'';if(custom.hidden)custom.value=''};
 icon.addEventListener('change',showCustom);showCustom();
 const refreshIcon=()=>{automatic.textContent='Automatic · '+(catalogue.find(item=>item.id===f?.id)?.icon??suggestIcon(name.value,cat.value))};
 name.addEventListener('input',refreshIcon);cat.addEventListener('change',refreshIcon);refreshIcon();
 const checks=Object.entries(ALLERGENS).map(([key,text])=>{const box=el('input',{type:'checkbox',id:'allergen-'+key,value:key});box.checked=(f?.allergens??[]).includes(key);return {box,view:el('label',{class:'allergen-option'},box,el('span',{text}))}});
 const labels=el('details',{class:'allergen-editor'},el('summary',{text:'Add allergen labels (optional)'}),el('p',{text:'Choose allergens from the actual ingredients. Catalogue suggestions stay visible; adding labels does not confirm safety.'}),...(f&&allergenInfo({...f,allergens:[]}).length?[el('div',{class:'catalogue-labels'},...allergenBadges({...f,allergens:[]}))]:[]),el('div',{class:'allergen-options'},...checks.map(c=>c.view)),el('p',{text:'Sulphites: EU declaration applies above 10 mg/kg or 10 mg/L. Other ingredients can also cause reactions.'}));
 dialog(f?'Edit food':'Add a food',label('Food name','foodName'),name,label('Category','foodCategory'),cat,label('Food icon','foodEmoji'),icon,customLabel,custom,labels,el('div',{class:'actions'},button('Cancel',()=>{if(allowDiscard())f?foodHistory(f.id):close()}),button(f?'Save':'Add food',()=>{const n=name.value.trim();if(!n)return say('Enter a name.');if(n.toLowerCase()!==f?.name.toLowerCase()&&foods().some(x=>x.id!==f?.id&&x.name.toLowerCase()===n.toLowerCase()))return say('That food already exists.');const chosen=icon.value==='custom'?custom.value.trim():icon.value;if(icon.value==='custom'&&!validEmoji(chosen))return say('Enter one valid emoji.');const id=f?.id??'custom:'+crypto.randomUUID();const selected=checks.filter(c=>c.box.checked).map(c=>c.box.value);if(mutate([{id,kind:'food',name:n,category:cat.value,deleted:false,...(chosen?{emoji:chosen}:{}),...(selected.length||f?.allergens!==undefined?{allergens:selected}:{})}])){if(f){foodHistory(id)}else{close();$('#search').value=n;search=n.toLowerCase();filter='all';category='';updateTabs();render()}say(f?'Food updated ✓':'Food added ✓')}},'primary')))}
function renderCompanion(){
 const feed=reminderFeed(data,localDate()),due=feed.filter(r=>r.due).length,paused=data.records.filter(r=>r.kind==='allergenPlan'&&!r.deleted&&r.phase==='paused').length;
 $('#companionStatus').textContent=due?due+' check-in'+(due===1?'':'s')+' to review':paused?paused+' paused plan'+(paused===1?'':'s'):feed.length?'No check-ins scheduled for today':'Track introduced allergens';
 $('#companion').disabled=blocked;
}
const sourceLink=(text,key)=>el('a',{href:SOURCES[key],target:'_blank',rel:'noopener noreferrer',text});
const noticeKey='curious-crumb:companion-welcome:v019';
function openCompanion(next=companionHome){
 let seen=false;try{seen=localStorage.getItem(noticeKey)==='yes'}catch{}
 if(seen){next();return}
 dialog('A little allergen guidance',el('p',{text:'Use these reminders once baby is ready for solids, never before 4 months. If eczema, known allergy or a previous reaction applies, consult your clinician before introducing foods. Introduce one new allergen per meal; use baby-safe textures.'}),el('p',{text:'Follow your baby’s appetite. Reminders are not proof of tolerance. Stop and seek advice if a reaction is suspected; for severe symptoms call 112.'}),el('p',{},sourceLink('Voedingscentrum','vc'),' · ',sourceLink('ASCIA','asciaParents'),' · ',sourceLink('Reaction guidance','reaction')),button('OK',()=>{try{localStorage.setItem(noticeKey,'yes')}catch{}next()},'primary'));
}
const sourceNames={leaflet:'Voedingscentrum: peanut & egg leaflet',vc:'Voedingscentrum: first foods',nvk:'Dutch paediatric society (NVK)',eczema:'Dutch eczema specialist guideline',diak:'Diakonessenhuis: early introduction',canada:'BC Children’s Hospital checklist (PHO, p. 17)',ascia:'ASCIA 2026 clinical guideline',asciaParents:'ASCIA parent guidance',sydney:'Sydney Children’s Hospitals',hse:'HSE Ireland',famp:'FAMP-IT clinician guidance',fampFamily:'FAMP-IT parent guidance',reaction:'Thuisarts: allergic reactions'};
function guidancePage(){
 dialog('Guidance & sources',button('Back',companionHome,'quiet'),el('h3',{text:'Getting started safely'}),el('p',{text:'Start when ready for solids, usually around 6 months and not before 4 months. Dutch guidance recommends peanut and hen’s egg before 8 months; eczema or known allergy may require earlier supervised introduction. Discuss risks with a clinician. Introduce one new allergen per meal and supervise feeding. Never give whole nuts, thick nut butter or raw egg; thin pastes, cook foods fully and use textures your baby can manage. Cow’s milk is not a main drink before age one.'}),el('h3',{text:'Reference amounts and reminders'}),el('p',{text:'Peanut and egg use the Dutch three-day example. For other covered foods, the Canadian specialist checklist provides an optional example: day 1 a tiny taste, wait 15 minutes then ¼ tsp if well; day 2 ¼ tsp, wait 15 minutes then 1–2 tsp if well; day 3 an age-appropriate portion. This is not an established minimum dose or a required three-day protocol. Do not force portions, catch up or increase if there is uncertainty, a reaction or interrupted introduction.'}),el('p',{text:'ASCIA 2026 recommends offering common allergens at least weekly after introduction (expert consensus). FAMP-IT serving examples are practical goals, not proven minimums. Choose weekly or every-three-days check-ins; individual nut and species logs are separate. No specific protocol is assigned for celery, mustard, lupin or other foods not covered. Sulphites are label awareness only.'}),el('p',{text:'A recorded tasting is not proof of swallowing, adequate dose or medical tolerance. New directly mapped tastings on an active plan update reminders; older logs are not automatically imported. Quantities are optional and not totalled.'}),el('h3',{text:'Suspected reaction'}),el('p',{text:'Stop the food and seek medical advice. For severe sudden symptoms such as breathing difficulty, tongue/throat swelling, collapse or becoming pale and drowsy, call 112. Follow your prescribed emergency plan. Resume a reaction-paused plan only after professional advice.'}),el('h3',{text:'Sources'}),el('ul',{class:'source-list'},...Object.entries(sourceNames).map(([key,title])=>el('li',{},sourceLink(title,key)))));
}
const iconForTarget=k=>lookup(TARGETS[k].introFood??TARGETS[k].foodIds[0])?.icon??'🍽️';
function feedText(p){
 const r=reminder(data,p,localDate());
 if(p.phase==='paused')return 'Paused · suspected reaction';
 if(r.state==='gap')return 'Introduction interrupted · review';
 if(r.state==='review')return 'Introduction logged · maintenance?';
 if(p.phase==='intro')return 'Day '+r.step+' of 3 · '+(r.due?'Today':r.next);
 return (r.due?'Check-in due':'Next '+r.next);
}
function shortNote(key,p){
 const t=TARGETS[key];if(!p||p.phase==='paused')return '';
 const r=reminder(data,p,localDate());
 if(p.phase==='intro'&&r.state!=='gap'&&r.state!=='review')return (t.source==='leaflet'?'Dutch example: ':'Canadian example: ')+t.steps[r.step-1]+(r.step>1?' · if previous serving went well':'');
 if(p.phase==='maintenance')return t.weekly?t.weekly+' per week':t.serving??'Regular age-appropriate serving';
 return '';
}
function companionHome(){
 const plans=data.records.filter(r=>r.kind==='allergenPlan'&&!r.deleted),today=localDate();
 const due=plans.filter(p=>p.phase!=='paused'&&reminder(data,p,today).due),upcoming=plans.filter(p=>p.phase!=='paused'&&!reminder(data,p,today).due).sort((a,b)=>reminder(data,a,today).next.localeCompare(reminder(data,b,today).next)),paused=plans.filter(p=>p.phase==='paused');
 const rowFor=p=>el('div',{class:'companion-row'},el('span',{class:'companion-icon','aria-hidden':'true',text:iconForTarget(p.target)}),button('',()=>companionDetail(p.target),'companion-open'),...(p.phase!=='paused'&&!['review','gap'].includes(reminder(data,p,today).state)?[button('Log',()=>intakeEditor(p.target),'companion-log')]:[]));
 function section(title,list){if(!list.length)return [];return [el('h3',{class:'companion-section',text:title}),...list.map(p=>{const row=rowFor(p),b=row.querySelector('.companion-open');b.append(el('strong',{text:TARGETS[p.target].name}),el('small',{text:feedText(p)}),...(shortNote(p.target,p)?[el('small',{class:'companion-amount',text:shortNote(p.target,p)})]:[]));return row})]}
 const remaining=Object.keys(TARGETS).filter(k=>!planFor(data,k)).sort((a,b)=>TARGETS[a].name.localeCompare(TARGETS[b].name));
 const pick=el('select',{id:'companionTarget','data-transient':''},...remaining.map(k=>el('option',{value:k,text:iconForTarget(k)+' '+TARGETS[k].name})));
 dialog('Allergens',...section('Today',due),...section('Coming up',upcoming),...section('Paused',paused),...(remaining.length?[el('details',{class:'companion-add',...(plans.length?{}:{open:''})},el('summary',{text:'Not started · '+remaining.length}),label('Choose a food','companionTarget'),pick,button('Start tracking',()=>planEditor(pick.value),'primary'))]:[]),button('Guidance & sources',guidancePage,'quiet companion-source'));
}
function companionDetail(key){
 const target=TARGETS[key],p=planFor(data,key),today=localDate(),intakes=confirmedIntakes(data,key,today),r=p?reminder(data,p,today):null;
 if(!p){planEditor(key);return}
 const pause=()=>{if(confirm('Suspected reaction? Stop this food and seek medical advice. Call 112 for severe symptoms.')&&transact(s=>update(s,[{id:planId(key),kind:'allergenPlan',target:key,phase:'paused',since:today,interval:p.interval,deleted:false}],catalogue)))companionDetail(key)};
 const off=()=>{if(transact(s=>{const latest=planFor(s,key);if(!latest||latest.phase==='paused')throw Error('Plan changed.');return update(s,[{...latest,deleted:true}],catalogue)}))companionHome()};
 const history=el('details',{class:'companion-add'},el('summary',{text:'History · '+intakes.length}),...intakes.slice().reverse().map(i=>el('div',{class:'history'},el('div',{class:'history-detail'},el('strong',{text:i.date+' · '+(lookup(i.foodId)?.name??i.foodId)}),el('small',{text:i.amount||'Amount not recorded'})),...(p.phase==='paused'?[]:[button('Edit',()=>intakeEditor(key,i.tasteId))]),button('Remove',()=>{if(confirm('Remove this allergen log? The original adventure stays.')&&mutate([{...i,deleted:true}]))companionDetail(key)}))));
 dialog(iconForTarget(key)+' '+target.name,button('Back',companionHome,'quiet'),el('strong',{text:feedText(p)}),
 ...(p.phase==='paused'?[el('p',{class:'reaction-warning',text:'Do not offer this food again until your clinician advises it is safe. Call 112 for severe symptoms.'}),button('Resume after clinician advice',()=>planEditor(key))]:[
 ...(shortNote(key,p)?[el('p',{text:shortNote(key,p)})]:[]),...(target.form?[el('small',{text:target.form})]:[]),
 ...(r.state==='gap'?[el('p',{text:'Do not catch up or increase after a gap. Review before resuming.'}),button('Review introduction',()=>planEditor(key),'primary')]:r.state==='review'?[button('Start maintenance',()=>planEditor(key,'maintenance'),'primary')]:[button('Log a tasting',()=>intakeEditor(key),'primary')]),
 el('details',{class:'companion-add'},el('summary',{text:'Settings'}),button('Change tracking',()=>planEditor(key)),button('Stop reminders',off)),button('Suspected reaction — pause',pause,'quiet danger')]),
 history,button('Guidance & sources',guidancePage,'quiet companion-source'));
}
function planEditor(key,preferred){
 const target=TARGETS[key],old=planFor(data,key),today=localDate();
 const phase=el('select',{id:'planPhase'},...(target.steps?[el('option',{value:'intro',text:'Start introduction'}),el('option',{value:'resume',text:'Already introducing'})]:[]),el('option',{value:'maintenance',text:'Already introduced · maintenance'}));
 phase.value=preferred??(old?.phase==='intro'?'resume':old?.phase==='maintenance'?'maintenance':target.steps?'intro':'maintenance');
 const date=dateInput('planSince',old&&old.phase!=='paused'?old.since:today),day=el('select',{id:'planStep'},...['1','2','3'].map(n=>el('option',{value:n,text:'Day '+n}))),interval=el('select',{id:'planInterval'},el('option',{value:'7',text:'Weekly'}),el('option',{value:'3',text:'Every 3 days'}));interval.value=String(old?.interval??7);
 day.value=String(old?.startStep??1);
 const dayRow=el('div',{},label('Resume from','planStep'),day),freqRow=el('div',{},label('Reminder frequency','planInterval'),interval);
 function refresh(){dayRow.style.display=phase.value==='resume'?'':'none';freqRow.style.display=phase.value==='maintenance'?'':'none'}
 phase.addEventListener('change',()=>{date.value=today;refresh()});refresh();
 dialog(iconForTarget(key)+' '+target.name,label('Tracking mode','planPhase'),phase,dayRow,label('Start date','planSince'),date,freqRow,...(target.steps?[el('small',{text:target.source==='leaflet'?'Dutch three-day example':'Optional Canadian three-day example'})]:[el('small',{text:'Regular tracking · no verified three-day plan'})]),...(old?.phase==='paused'?[el('p',{class:'reaction-warning',text:'Only resume after a clinician says it is safe.'})]:[]),
 button('Save',()=>{
  if(!checkDate(date.value))return;if(old?.phase==='paused'&&date.value!==today)return say('Start a reviewed plan from today.');
  if(old?.phase==='paused'&&!confirm('Has your clinician advised that this food can be offered again?'))return;
  if(transact(s=>{const latest=planFor(s,key);if(latest?.phase==='paused'&&old?.phase!=='paused')throw Error('Plan is paused.');return update(s,[{id:planId(key),kind:'allergenPlan',target:key,phase:phase.value==='maintenance'?'maintenance':'intro',since:date.value,interval:Number(interval.value),startStep:phase.value==='resume'?Number(day.value):1,deleted:false}],catalogue)}))companionDetail(key)
 },'primary'),button('Cancel',()=>{if(allowDiscard())old?companionDetail(key):companionHome()},'quiet'));
}
function intakeEditor(key,preferred){
 const target=TARGETS[key],p=planFor(data,key),today=localDate();if(!p||p.phase==='paused'){companionDetail(key);return}
 const eligible=tastes().filter(t=>t.date<=today&&target.foodIds.includes(t.foodId)),existing=el('select',{id:'intakeTaste'},el('option',{value:'',text:'Log a new tasting'}),...eligible.map((t,i)=>el('option',{value:t.id,text:t.date+' · '+(lookup(t.foodId)?.name??t.foodId)+' · entry '+(eligible.length-i)})));
 if(preferred&&eligible.some(t=>t.id===preferred))existing.value=preferred;
 const food=el('select',{id:'intakeFood'},...target.foodIds.map(id=>el('option',{value:id,text:lookup(id)?.name??id}))),date=dateInput('intakeDate'),amount=el('input',{id:'intakeAmount',maxlength:'100',placeholder:'Amount eaten (optional)'});food.value=target.introFood??target.foodIds[0];
 const newRow=el('div',{},label('Food','intakeFood'),food,label('Date','intakeDate'),date);
 function refresh(){const t=eligible.find(t=>t.id===existing.value),i=t?confirmedIntakes(data,key,today).find(i=>i.tasteId===t.id):null;newRow.style.display=t?'none':'';amount.value=i?.amount??'';amount.disabled=!!i?.step}
 existing.addEventListener('change',refresh);refresh();
 dialog(iconForTarget(key)+' '+target.name,...(shortNote(key,p)?[el('p',{text:shortNote(key,p)})]:[]),...(target.form?[el('small',{text:target.form})]:[]),newRow,label('Amount eaten (optional)','intakeAmount'),amount,button('Log',()=>{
  if(!existing.value&&!checkDate(date.value))return;
  if(transact(s=>{const latest=planFor(s,key);if(!latest||latest.phase==='paused')throw Error('Plan is paused.');
   let next=s,t=allTastes(s).find(t=>t.id===existing.value);if(existing.value&&!t)throw Error('Tasting changed.');if(!t){t={id:crypto.randomUUID(),kind:'taste',foodId:food.value,date:date.value,notes:'',deleted:false};next=update(s,[t],catalogue)}
   if(!target.foodIds.includes(t.foodId))throw Error('Food changed.');
   const old=next.records.find(r=>r.id===intakeId(key,t.id)&&!r.deleted);
   return update(next,[{id:intakeId(key,t.id),kind:'allergenIntake',target:key,tasteId:t.id,foodId:t.foodId,date:t.date,amount:old?.step?old.amount:amount.value.trim(),step:old?.step??0,...(old?.step?{}:{logged:true}),deleted:false}],catalogue)
  }))companionDetail(key)
 },'primary'),el('details',{class:'companion-add',...(preferred?{open:''}:{})},el('summary',{text:'Use an existing tasting instead'}),label('Recorded ingredient','intakeTaste'),existing),button('Cancel',()=>{if(allowDiscard())companionDetail(key)},'quiet'));
}
function download(name,raw,type='application/json'){const url=URL.createObjectURL(new Blob([raw],{type})),a=el('a',{href:url,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function exportJSON(){read();if(blocked){say('Data cannot be read. Export raw storage instead.');return}download('curious-crumb-backup-'+localDate()+'.json',JSON.stringify(exportData(data),null,2));say('Backup created ✓')}
function rawExport(){try{const raw=localStorage.getItem(KEY);if(raw===null)return say('No saved data found.');download('curious-crumb-recovery-'+localDate()+'.json',raw)}catch{say('Storage cannot be accessed.')}}
async function importFile(file){try{if(file.size>25000000)throw Error('Backup is too large.');const incoming=validate(JSON.parse(await file.text()),catalogue);read();if(blocked)throw Error('Existing storage is unreadable. Export raw data before attempting recovery.');const result=merge(data,incoming,catalogue);if(!confirm('Add '+result.added+' missing records? '+result.identical+' identical and '+result.conflicts+' conflicting records will remain unchanged, except a reaction pause is always preserved.'))return;if(commit(result.data)){settings();say('Imported '+result.added+' records.')}}catch(e){say(e.message||'Unable to import. Existing records unchanged.')}}
function settings(){const file=el('input',{type:'file',accept:'.json,application/json',id:'backupFile'});file.disabled=blocked;file.addEventListener('change',()=>file.files[0]&&importFile(file.files[0]));
 dialog('Settings & backup',el('p',{text:'Your data stays in this browser. Clearing site data, losing the device or changing the site address can lose access to your record. Keep a private JSON backup.'}),el('div',{class:'actions'},button(blocked?'Export raw storage':'Export JSON',blocked?rawExport:exportJSON,'primary')),label('Restore / merge JSON backup','backupFile'),file,el('p',{text:'Restore adds missing records; existing IDs and deletions remain, except an imported reaction pause takes priority for safety. Use an empty browser to restore an exact backup.'}),el('h3',{text:'Add to home screen'}),el('p',{text:'Android: open your browser menu and choose Install app or Add to home screen. iPhone: use Safari’s Share menu → Add to Home Screen. Back up first; browser and installed-app storage may differ.'}),el('p',{text:'The Curious Crumb v0.1.9 · Local only'}))}
function updateTabs(){document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.filter===filter)))}
$('#search').addEventListener('input',e=>{search=e.target.value.trim().toLowerCase();render()});$('#category').addEventListener('change',e=>{category=e.target.value;render()});
$('#allergenKind').append(...Object.entries(ALLERGENS).map(([value,text])=>el('option',{value,text})));$('#allergenKind').addEventListener('change',e=>{allergenKind=e.target.value;render()});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;updateTabs();render()}));
$('#sort').addEventListener('change',e=>{sortMode=e.target.value;render()});$('#logMeal').addEventListener('click',()=>adventureEditor());
$('#settings').addEventListener('click',settings);$('#newFood').addEventListener('click',()=>foodEditor());$('#history').addEventListener('click',globalHistory);
window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null){read();render();if($('#modal').open){close();say('Record updated in another tab.')}}});
$('#companion').addEventListener('click',()=>openCompanion());
window.addEventListener('focus',()=>renderCompanion());document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderCompanion()});setInterval(renderCompanion,60000);
read();render();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>status('Saved on this device · Offline install unavailable'));
