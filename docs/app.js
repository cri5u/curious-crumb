import {TARGETS,SOURCES,planId,intakeId,targetForFood,planFor,confirmedIntakes,introductionProgress,reminder,reminderFeed,plusDays} from './companion.js';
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
function log(food,date=localDate(),notes=''){const first=tastes(food.id).length===0;if(mutate([{id:crypto.randomUUID(),kind:'taste',foodId:food.id,date,notes,deleted:false}])){if(first)fireworks();say(first?'A new little first! 🎉':'Adventure recorded ✓');return true}return false}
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
 ...ts.map(t=>{const f=lookup(t.foodId);return el('div',{class:'meal-ingredient'},el('strong',{text:(f?.icon??'🍽️')+' '+(f?.name??'Unknown food')}),...(t.notes?[el('p',{class:'meal-note',text:t.notes})]:[]),...targetForFood(t.foodId).map(k=>{const intake=confirmedIntakes(data,k,localDate()).find(r=>r.tasteId===t.id);return button(intake?'Intake confirmed'+(intake.amount?' · '+intake.amount:''):'Confirm '+TARGETS[k].name+' intake',()=>planFor(data,k)?.phase==='paused'?companionDetail(k):planFor(data,k)?intakeEditor(k,t.id):companionDetail(k),'intake-link')}))}),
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
  if(transact(s=>{const result=saveAdventure(s,{id:meal?.id,date:date.value,name:name.value.trim(),notes:notes.value,ingredients:[...selected.values()]},catalogue);savedId=result.id;return result.data})){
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
function guidance(){return el('details',{class:'companion-guidance'},el('summary',{text:'Safety & official Dutch guidance'}),el('p',{text:'For infants ready for solids, Dutch guidance recommends introducing peanut and hen’s egg before 8 months, after getting used to first tastes from 4 months. If eczema, known food allergy, a previous reaction or other concerns apply, discuss introduction with your clinician first; higher-risk infants may need supervised introduction. Do not start before 4 months or before readiness. Stay with your baby; never give whole nuts or thick lumps of nut butter. Use age-appropriate textures. Cow’s milk is not a main drink before age one.'}),el('p',{text:'The Voedingscentrum leaflet provides a three-day example and weekly intake until at least age one; its current web page says to continue. Dutch eczema specialist guidance suggests twice-weekly intake and different durations for that risk group. Follow your clinician’s plan, not an app schedule, when it differs.'}),el('p',{text:'No verified universal dose or interval is assigned here to other foods. No symptoms noticed is not a diagnosis of tolerance or a guarantee against future reactions.'}),el('p',{},sourceLink('Voedingscentrum leaflet','leaflet'),' · ',sourceLink('Current advice','vc'),' · ',sourceLink('NVK','nvk'),' · ',sourceLink('Eczema guideline','eczema')),el('p',{text:'If a reaction is suspected, stop that food and contact your clinician. For sudden severe symptoms (such as trouble breathing, tongue/throat swelling, collapse or becoming pale and drowsy), call 112. Follow any prescribed emergency plan.'}),sourceLink('Thuisarts: severe allergic reaction','reaction'))}
function feedText(p){
 const r=reminder(data,p,localDate());
 if(p.phase==='paused')return 'Paused — no feeding reminders';
 if(r.state==='gap')return 'Introduction gap — review with your clinician; do not catch up';
 if(r.state==='review')return 'Three steps recorded — review before maintenance';
 if(r.state==='intro')return 'Introduction step '+r.step+' to review';
 if(p.phase==='intro')return 'Next check-in '+r.next+' · step '+r.step;
 return (r.due?'Check-in due':'Next check-in '+r.next)+(r.last?' · last confirmed '+r.last:' · no confirmed intake in this plan');
}
function companionHome(){
 const plans=data.records.filter(r=>r.kind==='allergenPlan'&&!r.deleted),pick=el('select',{id:'companionTarget'},...Object.entries(TARGETS).sort((a,b)=>a[1].name.localeCompare(b[1].name)).map(([k,t])=>el('option',{value:k,text:t.name})));
 dialog('Allergen companion',el('p',{text:'Optional check-ins. Nothing is counted as eaten or tolerated until you explicitly confirm it.'}),guidance(),...plans.map(p=>el('div',{class:'companion-card'},el('strong',{text:TARGETS[p.target].name}),el('p',{text:feedText(p)}),button('View '+TARGETS[p.target].name,()=>companionDetail(p.target)))),label('Choose an allergen or specific food','companionTarget'),pick,button('Open tracking',()=>companionDetail(pick.value),'primary'));
}
function companionDetail(key){
 const target=TARGETS[key],p=planFor(data,key),today=localDate(),intakes=confirmedIntakes(data,key,today),r=p?reminder(data,p,today):null;
 const weekly=intakes.filter(i=>i.date>=plusDays(today,-6));
 dialog(target.name,button('Back to companion',companionHome),guidance(),
 ...(p?.phase==='paused'?[el('div',{class:'reaction-warning'},el('strong',{text:'Reaction safeguard: paused'}),el('p',{text:'Do not offer this food again until your clinician advises it is safe. Seek urgent help for severe symptoms; call 112. Reminders are off.'})),button('Review plan after clinician advice',()=>planEditor(key))]:[
 ...(target.steps?[el('div',{class:'companion-card'},el('strong',{text:'Official Voedingscentrum example'}),el('p',{text:target.form+'.'}),el('p',{text:'Day 1: '+target.steps[0]+' · Day 2: '+target.steps[1]+' · Day 3: '+target.steps[2]}),el('p',{text:'After successful introduction: '+target.weekly+' per week, in one or several feeds. '+target.split}),el('p',{class:'meal-subtitle',text:'Reference amounts, not a requirement to finish. Do not force feeds, double up or increase after a reaction, uncertainty or an interrupted schedule. Follow professional advice.'}))]:[el('p',{text:'Optional food-specific tracking only. No official quantity or three-day dosing schedule is assigned. A different nut, fish or grain is not confirmed by this record.'})]),
 ...(p?[el('div',{class:'companion-card'},el('strong',{text:feedText(p)}),...(p.phase==='intro'?[el('p',{text:introductionProgress(data,p,today).length+' of 3 consecutive steps explicitly recorded. A missed check-in never advances the schedule.'})]:[el('p',{text:'Optional check-in every '+p.interval+' days. The reminder concerns the last recorded symptom-free intake, not whether the weekly amount was achieved.'})]),button('Confirm an intake',()=>intakeEditor(key),'primary'),button(p.phase==='intro'&&r.state==='review'?'Review / start maintenance':'Review reminder settings',()=>planEditor(key)),button('Turn off check-ins',()=>{if(confirm('Turn off reminders for this food? This does not advise stopping regular feeding. Confirmed intake history will stay.')&&transact(s=>{const latest=planFor(s,key);if(!latest||latest.phase==='paused')throw Error('The plan changed. Review it first.');return update(s,[{...latest,deleted:true}],catalogue)}))companionDetail(key)}))]:[button('Start tracking',()=>planEditor(key),'primary')]),
 button('Suspected reaction — pause',()=>{if(confirm('Pause all reminders for '+target.name+'? Stop this food and get medical advice. Call 112 for severe symptoms.')&&transact(s=>update(s,[{id:planId(key),kind:'allergenPlan',target:key,phase:'paused',since:today,interval:p?.interval??7,deleted:false}],catalogue)))companionDetail(key)},'danger')]),
 el('h3',{text:'Confirmed intake history'}),el('p',{text:weekly.length+' recorded in the last 7 calendar days. Amounts are not added or converted; unknown amounts do not establish that a weekly target was met.'}),
 ...intakes.slice().reverse().map(i=>el('div',{class:'history'},el('div',{class:'history-detail'},el('strong',{text:i.date+' · '+(lookup(i.foodId)?.name??i.foodId)}),el('small',{text:(i.amount||'Amount unknown')+(i.step?' · step '+i.step:'')+' · no symptoms noticed'})),...(p?.phase==='paused'?[]:[button('Edit',()=>intakeEditor(key,i.tasteId))]),button('Remove',()=>{if(confirm('Remove this confirmation? The original adventure stays.')&&mutate([{...i,deleted:true}]))companionDetail(key)}))),
 ...(!intakes.length?[el('p',{text:'No explicit confirmations. Earlier quick logs remain unchanged.'})]:[]));
}
function planEditor(key){
 const target=TARGETS[key],old=planFor(data,key),today=localDate();
 const phase=el('select',{id:'planPhase'},...(target.steps?[el('option',{value:'intro',text:'Track three-day introduction'})]:[]),el('option',{value:'maintenance',text:'Already introduced / clinician-approved maintenance'}));
 phase.value=old&&old.phase!=='paused'?old.phase:target.steps?'intro':'maintenance';
 const date=dateInput('planSince',old&&old.phase!=='paused'?old.since:today),interval=el('select',{id:'planInterval'},el('option',{value:'7',text:'Weekly check-in'}),el('option',{value:'3',text:'Every 3 days (optional scheduling)'}));interval.value=String(old?.interval??7);
 const consent=el('input',{id:'planConsent',type:'checkbox'}),consentText=el('span'),explain=el('p',{class:'meal-subtitle'});
 const refresh=()=>{interval.disabled=phase.value==='intro';explain.textContent=phase.value==='intro'?'Only use the reference if your baby is ready and it is appropriate for your situation. Confirm each actual day separately.':'Select maintenance only if this specific food has been introduced without observed symptoms and regular feeding is appropriate, or your clinician has approved a plan. The interval is a reminder, not a prescription.';consentText.textContent=old?.phase==='paused'?'My clinician has advised that this food can be reintroduced or maintained, and I will follow their plan.':phase.value==='maintenance'?'This specific food has been introduced without noticed symptoms and regular feeding is appropriate, or my clinician has approved maintenance.':'I have read the safety advice and my baby is ready for solids; I have discussed relevant risk factors with a clinician.';consent.checked=false};
 phase.addEventListener('change',refresh);refresh();
 dialog('Track '+target.name,guidance(),label('Tracking mode','planPhase'),phase,label('Tracking start date','planSince'),date,label('Optional maintenance check-in interval','planInterval'),interval,explain,
 el('label',{class:'group-choice'},consent,consentText),
 button('Cancel',()=>{if(allowDiscard())companionDetail(key)}),button('Save plan',()=>{
  if(!consent.checked)return say('Please confirm the safety guidance first.');
  if(!checkDate(date.value))return;
  if(old?.phase==='paused'&&date.value!==today)return say('Start a reviewed plan from today.');
  if(transact(s=>{const latest=planFor(s,key);if(latest?.phase==='paused'&&old?.phase!=='paused')throw Error('Plan is paused. Review with your clinician.');return update(s,[{id:planId(key),kind:'allergenPlan',target:key,phase:phase.value,since:date.value,interval:Number(interval.value),deleted:false}],catalogue)}))companionDetail(key)
 },'primary'));
}
function intakeEditor(key,preferred){
 const target=TARGETS[key],p=planFor(data,key),today=localDate();if(!p||p.phase==='paused'){companionDetail(key);return}
 const eligible=tastes().filter(t=>t.date<=today&&target.foodIds.includes(t.foodId)),pick=el('select',{id:'intakeTaste'},el('option',{value:'',text:'Choose a recorded ingredient…'}),...eligible.map((t,i)=>el('option',{value:t.id,text:t.date+' · '+(lookup(t.foodId)?.name??t.foodId)+' · '+titleFor(adventureForTaste(data,t.id))+' · entry '+(eligible.length-i)+(t.notes?' · '+t.notes.slice(0,40):'')})));
 if(preferred&&eligible.some(t=>t.id===preferred))pick.value=preferred;
 const amount=el('input',{id:'intakeAmount',maxlength:'100',placeholder:'e.g. ½ tsp, a small taste, or leave blank'}),consent=el('input',{type:'checkbox',id:'intakeConfirm'}),step=el('input',{type:'checkbox',id:'intakeStep'}),stepLabel=el('label',{class:'group-choice'},step,el('span')),stepInfo=el('p',{class:'meal-subtitle'});
 let stepNumber=0,previousStep=0;
 function refresh(){
  const t=eligible.find(t=>t.id===pick.value),old=confirmedIntakes(data,key,today).find(i=>i.tasteId===t?.id);
  amount.value=old?.amount??'';consent.checked=!!old;step.checked=false;stepNumber=0;previousStep=old?.step??0;
  if(p.phase==='intro'&&t?.foodId===target.introFood&&t.date>=p.since){
   const existing=old?.step??0,others={...data,records:data.records.filter(i=>i.id!==old?.id)},days=introductionProgress(others,p,today);
   const next=days.length+1,valid=next<=3&&(!days.length||t.date===plusDays(days.at(-1),1));
   stepNumber=existing|| (valid?next:0);step.checked=!!existing;
  }
  amount.disabled=!!step.checked||!!(previousStep&&!stepNumber);stepLabel.hidden=!stepNumber;stepLabel.style.display=stepNumber?'':'none';
  stepLabel.lastChild.textContent=stepNumber?'I confirm the full step '+stepNumber+' reference amount ('+target.steps[stepNumber-1]+') was actually eaten in the specified form, without symptoms noticed.':'';
  stepInfo.textContent=previousStep&&!stepNumber?'A previously confirmed introduction step is retained. Remove the confirmation if it was incorrect.':p.phase==='intro'&&!stepNumber?'This entry cannot advance a consecutive introduction step. You can still record actual intake; do not catch up or increase based on this app.':'';
 }
 pick.addEventListener('change',refresh);step.addEventListener('change',()=>{amount.disabled=step.checked;if(step.checked)amount.value=target.steps[stepNumber-1]});refresh();
 dialog('Confirm '+target.name+' intake',el('p',{text:'First log the actual adventure as usual, then choose its ingredient here. This does not add another adventure.'}),...(!eligible.length?[el('p',{text:'No matching ingredient logs yet. Close this and log the adventure first.'})]:[]),label('Recorded ingredient','intakeTaste'),pick,label('Actually eaten amount (optional)','intakeAmount'),amount,el('label',{class:'group-choice'},consent,el('span',{text:'This specific food was actually swallowed and no symptoms were noticed. I checked the actual ingredients and preparation.'})),stepLabel,stepInfo,el('p',{text:'If symptoms are suspected, do not confirm; use the pause button in the companion and contact your clinician.'}),
 button('Cancel',()=>{if(allowDiscard())companionDetail(key)}),button('Save confirmation',()=>{
  const t=eligible.find(t=>t.id===pick.value);if(!t||!consent.checked)return say('Choose an ingredient and explicitly confirm actual intake without noticed symptoms.');
  if(transact(s=>{const latest=planFor(s,key),current=allTastes(s).find(x=>x.id===t.id);if(!latest||latest.phase==='paused'||!current||current.date!==t.date||current.foodId!==t.foodId)throw Error('The plan or ingredient changed. Reopen this form.');if(latest.phase!==p.phase||latest.since!==p.since)throw Error('Plan changed. Reopen this form.');const id=intakeId(key,t.id);return update(s,[{id,kind:'allergenIntake',target:key,tasteId:t.id,foodId:t.foodId,date:t.date,amount:step.checked?target.steps[stepNumber-1]:amount.value.trim(),step:step.checked?stepNumber:stepNumber?0:previousStep,deleted:false}],catalogue)}))companionDetail(key)
 },'primary'));
}
function download(name,raw,type='application/json'){const url=URL.createObjectURL(new Blob([raw],{type})),a=el('a',{href:url,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function exportJSON(){read();if(blocked){say('Data cannot be read. Export raw storage instead.');return}download('curious-crumb-backup-'+localDate()+'.json',JSON.stringify(exportData(data),null,2));say('Backup created ✓')}
function rawExport(){try{const raw=localStorage.getItem(KEY);if(raw===null)return say('No saved data found.');download('curious-crumb-recovery-'+localDate()+'.json',raw)}catch{say('Storage cannot be accessed.')}}
async function importFile(file){try{if(file.size>25000000)throw Error('Backup is too large.');const incoming=validate(JSON.parse(await file.text()),catalogue);read();if(blocked)throw Error('Existing storage is unreadable. Export raw data before attempting recovery.');const result=merge(data,incoming,catalogue);if(!confirm('Add '+result.added+' missing records? '+result.identical+' identical and '+result.conflicts+' conflicting records will remain unchanged, except a reaction pause is always preserved.'))return;if(commit(result.data)){settings();say('Imported '+result.added+' records.')}}catch(e){say(e.message||'Unable to import. Existing records unchanged.')}}
function settings(){const file=el('input',{type:'file',accept:'.json,application/json',id:'backupFile'});file.disabled=blocked;file.addEventListener('change',()=>file.files[0]&&importFile(file.files[0]));
 dialog('Settings & backup',el('p',{text:'Your data stays in this browser. Clearing site data, losing the device or changing the site address can lose access to your record. Keep a private JSON backup.'}),el('div',{class:'actions'},button(blocked?'Export raw storage':'Export JSON',blocked?rawExport:exportJSON,'primary')),label('Restore / merge JSON backup','backupFile'),file,el('p',{text:'Restore adds missing records; existing IDs and deletions remain, except an imported reaction pause takes priority for safety. Use an empty browser to restore an exact backup.'}),el('h3',{text:'Add to home screen'}),el('p',{text:'Android: open your browser menu and choose Install app or Add to home screen. iPhone: use Safari’s Share menu → Add to Home Screen. Back up first; browser and installed-app storage may differ.'}),el('p',{text:'The Curious Crumb v0.1.8 · Local only'}))}
function updateTabs(){document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.filter===filter)))}
$('#search').addEventListener('input',e=>{search=e.target.value.trim().toLowerCase();render()});$('#category').addEventListener('change',e=>{category=e.target.value;render()});
$('#allergenKind').append(...Object.entries(ALLERGENS).map(([value,text])=>el('option',{value,text})));$('#allergenKind').addEventListener('change',e=>{allergenKind=e.target.value;render()});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;updateTabs();render()}));
$('#sort').addEventListener('change',e=>{sortMode=e.target.value;render()});$('#logMeal').addEventListener('click',()=>adventureEditor());
$('#settings').addEventListener('click',settings);$('#newFood').addEventListener('click',()=>foodEditor());$('#history').addEventListener('click',globalHistory);
window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null){read();render();if($('#modal').open){close();say('Record updated in another tab.')}}});
$('#companion').addEventListener('click',companionHome);
window.addEventListener('focus',()=>renderCompanion());document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderCompanion()});setInterval(renderCompanion,60000);
read();render();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>status('Saved on this device · Offline install unavailable'));
