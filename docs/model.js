import {TARGETS,planId,intakeId} from './companion.js';
import {validAllergens} from './allergens.js';
import {validEmoji,foodIcon} from './catalogue.js';
export const FORMAT='curious-crumb', VERSION=4, KEY='curious-crumb:local:v1';
export const blank=()=>({format:FORMAT,version:VERSION,records:[]});
export function localDate(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const str=(v,max)=>typeof v==='string'&&v.length<=max;
const stamp=v=>typeof v==='string'&&!isNaN(Date.parse(v))&&new Date(v).toISOString()===v;
export function validate(data,catalogue){
 if(!data||data.format!==FORMAT||![1,2,3,VERSION].includes(data.version)||!Array.isArray(data.records)||data.records.length>50000)throw Error('Unsupported or invalid Curious Crumb data.');
 const ids=new Set(),foodIds=new Set(catalogue.map(x=>x.id)),records=[];
 for(const r of data.records){
  if(!r||typeof r.id!=='string'||ids.has(r.id)||typeof r.deleted!=='boolean')throw Error('Invalid or duplicate record ID.');
  ids.add(r.id);
  let item;
  if(r.kind==='food'){
   if(!(foodIds.has(r.id)||(r.id.startsWith('custom:')&&uuid.test(r.id.slice(7))))||!str(r.name,100)||!r.name.trim()||r.name!==r.name.trim()||!str(r.category,50)||!r.category.trim()||(r.deleted&&catalogue.some(f=>f.id===r.id)))throw Error('Invalid food record.');
   foodIds.add(r.id);item={id:r.id,kind:r.kind,name:r.name,category:r.category,deleted:r.deleted};
   if(r.emoji!==undefined){if(!validEmoji(r.emoji))throw Error('Invalid food emoji.');item.emoji=r.emoji}
   if(r.allergens!==undefined){if(!validAllergens(r.allergens))throw Error('Invalid allergen labels.');item.allergens=[...r.allergens]}
  }else if(r.kind==='taste'){
   if(!uuid.test(r.id)||typeof r.foodId!=='string'||!validDate(r.date)||!str(r.notes??'',2000))throw Error('Invalid tasting record.');
   item={id:r.id,kind:r.kind,foodId:r.foodId,date:r.date,notes:r.notes??'',deleted:r.deleted};
  }else if(r.kind==='meal'&&data.version>=2){
   if(!uuid.test(r.id)||!validDate(r.date)||!str(r.name??'',100)||!str(r.notes??'',2000)||!Array.isArray(r.tasteIds)||r.tasteIds.length>50000||new Set(r.tasteIds).size!==r.tasteIds.length||!r.tasteIds.every(id=>typeof id==='string'&&uuid.test(id)))throw Error('Invalid meal record.');
   item={id:r.id,kind:r.kind,date:r.date,name:r.name??'',notes:r.notes??'',tasteIds:[...r.tasteIds],deleted:r.deleted};
  }else if(r.kind==='allergenPlan'&&data.version>=3){
   if(!Object.hasOwn(TARGETS,r.target)||r.id!==planId(r.target)||!['intro','maintenance','paused'].includes(r.phase)||!validDate(r.since)||![3,7].includes(r.interval)||(r.phase==='intro'&&!TARGETS[r.target].steps)||(r.startStep!==undefined&&(data.version<4||![1,2,3].includes(r.startStep))))throw Error('Invalid allergen plan.');
   item={id:r.id,kind:r.kind,target:r.target,phase:r.phase,since:r.since,interval:r.interval,deleted:r.deleted};if(r.startStep!==undefined)item.startStep=r.startStep;
  }else if(r.kind==='allergenIntake'&&data.version>=3){
   const target=Object.hasOwn(TARGETS,r.target)?TARGETS[r.target]:null;
   if(!target||!uuid.test(r.tasteId)||r.id!==intakeId(r.target,r.tasteId)||!target.foodIds.includes(r.foodId)||!validDate(r.date)||!str(r.amount,100)||![0,1,2,3].includes(r.step)||(r.logged!==undefined&&(data.version<4||r.logged!==true||r.step!==0))||(r.step>0&&(!target.steps||target.introFood!==r.foodId||r.amount!==target.steps[r.step-1])))throw Error('Invalid allergen intake confirmation.');
   item={id:r.id,kind:r.kind,target:r.target,tasteId:r.tasteId,foodId:r.foodId,date:r.date,amount:r.amount,step:r.step,deleted:r.deleted};if(r.logged===true)item.logged=true;
  }else throw Error('Unknown record type.');
  for(const field of ['createdAt','updatedAt'])if(r[field]!==undefined){if(!stamp(r[field]))throw Error('Invalid record timestamp.');item[field]=r[field]}
  records.push(item);
 }
 if(records.some(r=>r.kind==='taste'&&!foodIds.has(r.foodId)))throw Error('A tasting refers to an unknown food.');
 const hidden=new Set(records.filter(r=>r.kind==='food'&&r.deleted).map(r=>r.id));
 if(records.some(r=>r.kind==='taste'&&!r.deleted&&hidden.has(r.foodId)))throw Error('A live tasting refers to a deleted food.');
 const tasteById=new Map(records.filter(r=>r.kind==='taste').map(r=>[r.id,r])),assigned=new Set();
 const plans=new Set(records.filter(r=>r.kind==='allergenPlan').map(r=>r.target));
 for(const intake of records.filter(r=>r.kind==='allergenIntake')){
  if(!tasteById.has(intake.tasteId)||tasteById.get(intake.tasteId).foodId!==intake.foodId||(!intake.deleted&&(tasteById.get(intake.tasteId).deleted||tasteById.get(intake.tasteId).date!==intake.date))||!plans.has(intake.target))throw Error('An allergen confirmation refers to an unknown ingredient or plan.');
 }
 for(const meal of records.filter(r=>r.kind==='meal')){
  if(meal.tasteIds.some(id=>!tasteById.has(id)))throw Error('A meal refers to an unknown tasting.');
  if(meal.deleted)continue;
  if(!meal.tasteIds.length)throw Error('A meal must contain at least one tasting.');
  const seenFoods=new Set();
  for(const id of meal.tasteIds){
   const t=tasteById.get(id);
   if(t.deleted||t.date!==meal.date||assigned.has(id)||seenFoods.has(t.foodId))throw Error('Inconsistent meal ingredients or dates.');
   assigned.add(id);seenFoods.add(t.foodId);
  }
 }
 return {format:FORMAT,version:VERSION,records};
}
export function update(data,changes,catalogue,now=new Date().toISOString()){
 const map=new Map(data.records.map(r=>[r.id,r]));
 for(const r of changes){const old=map.get(r.id);map.set(r.id,{...r,createdAt:old?.createdAt??r.createdAt??now,updatedAt:now})}
 for(const r of map.values())if(r.kind==='allergenIntake'&&!r.deleted){
  const t=map.get(r.tasteId);if(t?.deleted||t?.date!==r.date)map.set(r.id,{...r,deleted:true,updatedAt:now});
 }
 return validate({...data,records:[...map.values()]},catalogue);
}
export function exportData(data){return {...data,exportedAt:new Date().toISOString()}}
export function merge(data,incoming,catalogue){
 const existing=new Map(data.records.map(r=>[r.id,r]));
 let added=0,identical=0,conflicts=0,paused=0;
 for(const r of incoming.records){if(existing.has(r.id)){if(JSON.stringify(existing.get(r.id))===JSON.stringify(r))identical++;else{conflicts++;const old=existing.get(r.id);if(r.kind==='allergenPlan'&&r.phase==='paused'&&old.phase!=='paused'){existing.set(r.id,{...old,phase:'paused',deleted:false});paused++}}}else{existing.set(r.id,r);added++}}
 for(const r of existing.values())if(r.kind==='allergenIntake'&&!r.deleted){
  const t=existing.get(r.tasteId);if(t?.deleted||t?.date!==r.date)existing.set(r.id,{...r,deleted:true});
 }
 // Refuse inconsistent merges, e.g. a new tasting of a locally deleted food.
 return {data:validate({...data,records:[...existing.values()]},catalogue),added,identical,conflicts,...(paused?{paused}:{})};
}
export function visibleFoods(data,catalogue){
 const map=new Map(catalogue.map(f=>[f.id,{...f}]));
 for(const r of data.records.filter(r=>r.kind==='food'))if(r.deleted)map.delete(r.id);else map.set(r.id,{...map.get(r.id),...r,icon:foodIcon(r,map.get(r.id))});
 return [...map.values()];
}
export function allTastes(data){return data.records.filter(r=>r.kind==='taste'&&!r.deleted).sort((a,b)=>b.date.localeCompare(a.date)||(b.createdAt??'').localeCompare(a.createdAt??'')||a.id.localeCompare(b.id))}

// Meals link existing tasting IDs. A tasting remains the sole source of per-food counts.
export function allMeals(data){return data.records.filter(r=>r.kind==='meal'&&!r.deleted).sort((a,b)=>b.date.localeCompare(a.date)||(b.createdAt??'').localeCompare(a.createdAt??'')||a.id.localeCompare(b.id))}
// Each explicit meal is one occasion; each ungrouped active tasting is one occasion.
// Never infer membership from equal dates, foods or timestamps.
export function adventureCount(data){
 const meals=allMeals(data),linked=new Set(meals.flatMap(m=>m.tasteIds));
 return meals.length+allTastes(data).filter(t=>!linked.has(t.id)).length;
}
export function mealForTaste(data,id){return allMeals(data).find(m=>m.tasteIds.includes(id))}
export function mealTastes(data,meal){const map=new Map(allTastes(data).map(t=>[t.id,t]));return meal.tasteIds.map(id=>map.get(id)).filter(Boolean)}
export function saveMeal(data,details,catalogue,newId=()=>crypto.randomUUID()){
 const old=details.id?allMeals(data).find(m=>m.id===details.id):null;
 if(details.id&&!old)throw Error('Meal no longer exists.');
 const previous=old?mealTastes(data,old):[],byId=new Map(previous.map(t=>[t.id,t]));
 if(!details.ingredients.length)throw Error('Select at least one ingredient.');
 const used=new Set(),changes=[];
 for(const ing of details.ingredients){
  const existing=ing.tasteId?byId.get(ing.tasteId):null;
  if(ing.tasteId&&(!existing||existing.foodId!==ing.foodId))throw Error('Meal ingredient no longer exists.');
  if(used.has(ing.foodId))throw Error('Choose each ingredient only once.');
  used.add(ing.foodId);changes.push({...existing,id:existing?.id??newId(),kind:'taste',foodId:ing.foodId,date:details.date,notes:ing.notes??'',deleted:false});
 }
 const tasteIds=changes.map(t=>t.id);
 changes.push(...previous.filter(t=>!tasteIds.includes(t.id)).map(t=>({...t,notes:'',deleted:true})));
 changes.push({...old,id:old?.id??newId(),kind:'meal',date:details.date,name:details.name??'',notes:details.notes??'',tasteIds,deleted:false});
 return update(data,changes,catalogue);
}
// A standalone tasting is a virtual one-ingredient adventure, never a new stored record.
const singleAdventure=t=>({id:t.id,kind:'standalone',date:t.date,name:'',notes:'',tasteIds:[t.id],createdAt:t.createdAt});
export function allAdventures(data){
 const ms=allMeals(data),linked=new Set(ms.flatMap(m=>m.tasteIds));
 return [...ms,...allTastes(data).filter(t=>!linked.has(t.id)).map(singleAdventure)].sort((a,b)=>b.date.localeCompare(a.date)||(b.createdAt??'').localeCompare(a.createdAt??'')||a.id.localeCompare(b.id));
}
export function adventureForTaste(data,id){
 return mealForTaste(data,id)??(data.records.some(t=>t.kind==='taste'&&t.id===id&&!t.deleted)?singleAdventure(data.records.find(t=>t.id===id)):undefined);
}
export function adventureName(custom,names){
 if(custom?.trim())return custom;
 if(!names.length)return 'Adventure';
 if(names.length===1)return names[0];
 if(names.length===2)return names.join(' & ');
 return names.slice(0,2).join(', ')+' + '+(names.length-2)+' more';
}
export function saveAdventure(data,details,catalogue,newId=()=>crypto.randomUUID()){
 const old=details.id?allAdventures(data).find(a=>a.id===details.id):null;
 if(details.id&&!old)throw Error('Adventure no longer exists.');
 if(!details.ingredients.length)throw Error('Select at least one ingredient.');
 const name=details.name??'',notes=details.notes??'',ing=details.ingredients[0];
 // A simple single ingredient stays in its original representation and retains its ID.
 if((!old||old.kind==='standalone')&&details.ingredients.length===1&&!name&&!notes&&(!old||ing.tasteId===old.id)){
  const existing=old?data.records.find(t=>t.id===old.id):null;
  if((ing.tasteId&&!existing)||(existing&&existing.foodId!==ing.foodId))throw Error('Adventure ingredient no longer exists.');
  const id=existing?.id??newId();
  return {id,data:update(data,[{...existing,id,kind:'taste',foodId:ing.foodId,date:details.date,notes:ing.notes??'',deleted:false}],catalogue)};
 }
 // Only promote a legacy/quick tasting when the user explicitly edits it to need a meal record.
 // Keep the original ingredient record and reuse the validated meal edit path, with one final write.
 if(old?.kind==='standalone'){
  const id=newId(),virtual={id,kind:'meal',date:old.date,name:'',notes:'',tasteIds:old.tasteIds,deleted:false,...(old.createdAt?{createdAt:old.createdAt}:{})};
  return {id,data:saveMeal({...data,records:[...data.records,virtual]},{...details,id},catalogue,newId)};
 }
 const next=saveMeal(data,details,catalogue,newId),existing=new Set(data.records.map(r=>r.id));
 const id=old?.id??next.records.find(r=>r.kind==='meal'&&!existing.has(r.id))?.id;
 if(!id)throw Error('Adventure could not be saved.');
 return {id,data:next};
}
export function removeAdventure(data,id,catalogue){
 const a=allAdventures(data).find(x=>x.id===id);if(!a)throw Error('Adventure no longer exists.');
 return a.kind==='meal'?removeMeal(data,id,catalogue):removeTastings(data,a.tasteIds,catalogue);
}
export function groupTastings(data,ids,details,catalogue,newId=()=>crypto.randomUUID()){
 const ts=allTastes(data),byId=new Map(ts.map(t=>[t.id,t])),assigned=new Set(allMeals(data).flatMap(m=>m.tasteIds)),selected=ids.map(id=>byId.get(id));
 if(ids.length<2||new Set(ids).size!==ids.length||selected.some(t=>!t||assigned.has(t.id)||t.date!==details.date)||new Set(selected.map(t=>t?.foodId)).size!==ids.length)throw Error('Select at least two ungrouped tastings of different foods on the same date.');
 return update(data,[{id:newId(),kind:'meal',date:details.date,name:details.name??'',notes:details.notes??'',tasteIds:[...ids],deleted:false}],catalogue);
}
const deletedMeal=m=>({...m,name:'',notes:'',deleted:true});
export function removeTastings(data,ids,catalogue,extra=[]){
 const remove=new Set(ids),changes=allTastes(data).filter(t=>remove.has(t.id)).map(t=>({...t,notes:'',deleted:true}));
 for(const m of allMeals(data)){
  const remaining=m.tasteIds.filter(id=>!remove.has(id));
  if(remaining.length!==m.tasteIds.length)changes.push(remaining.length?{...m,tasteIds:remaining}:deletedMeal(m));
 }
 return update(data,[...extra,...changes],catalogue);
}
export function removeMeal(data,id,catalogue,keepTastings=false){
 const meal=allMeals(data).find(m=>m.id===id);if(!meal)throw Error('Meal no longer exists.');
 return keepTastings?update(data,[deletedMeal(meal)],catalogue):removeTastings(data,meal.tasteIds,catalogue);
}
export function tastingStats(records){
 const stats=new Map();for(const t of records){if(t.deleted)continue;const s=stats.get(t.foodId)??{count:0,last:''};s.count++;if(t.date>s.last)s.last=t.date;stats.set(t.foodId,s)}return stats;
}
export function sortFoods(foods,stats,mode='az'){
 const info=id=>stats.get(id)??{count:0,last:''};
 return [...foods].sort((a,b)=>{const x=info(a.id),y=info(b.id);let d=0;
  if(mode==='least')d=x.count-y.count;
  if(mode==='most')d=y.count-x.count;
  if(mode==='recent'||mode==='oldest')d=(!x.last)-(!y.last)||(mode==='recent'?y.last.localeCompare(x.last):x.last.localeCompare(y.last));
  return d||a.name.localeCompare(b.name)||a.id.localeCompare(b.id);
 });
}
