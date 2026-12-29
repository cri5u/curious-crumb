import {validAllergens} from './allergens.js';
import {validEmoji,foodIcon} from './catalogue.js';
export const FORMAT='curious-crumb', VERSION=1, KEY='curious-crumb:local:v1';
export const blank=()=>({format:FORMAT,version:VERSION,records:[]});
export function localDate(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const str=(v,max)=>typeof v==='string'&&v.length<=max;
const stamp=v=>typeof v==='string'&&!isNaN(Date.parse(v))&&new Date(v).toISOString()===v;
export function validate(data,catalogue){
 if(!data||data.format!==FORMAT||data.version!==VERSION||!Array.isArray(data.records)||data.records.length>50000)throw Error('Unsupported or invalid Curious Crumb data.');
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
  }else throw Error('Unknown record type.');
  for(const field of ['createdAt','updatedAt'])if(r[field]!==undefined){if(!stamp(r[field]))throw Error('Invalid record timestamp.');item[field]=r[field]}
  records.push(item);
 }
 if(records.some(r=>r.kind==='taste'&&!foodIds.has(r.foodId)))throw Error('A tasting refers to an unknown food.');
 const hidden=new Set(records.filter(r=>r.kind==='food'&&r.deleted).map(r=>r.id));
 if(records.some(r=>r.kind==='taste'&&!r.deleted&&hidden.has(r.foodId)))throw Error('A live tasting refers to a deleted food.');
 return {format:FORMAT,version:VERSION,records};
}
export function update(data,changes,catalogue,now=new Date().toISOString()){
 const map=new Map(data.records.map(r=>[r.id,r]));
 for(const r of changes){const old=map.get(r.id);map.set(r.id,{...r,createdAt:old?.createdAt??r.createdAt??now,updatedAt:now})}
 return validate({...data,records:[...map.values()]},catalogue);
}
export function exportData(data){return {...data,exportedAt:new Date().toISOString()}}
export function merge(data,incoming,catalogue){
 const existing=new Map(data.records.map(r=>[r.id,r]));
 let added=0,identical=0,conflicts=0;
 for(const r of incoming.records){if(existing.has(r.id)){if(JSON.stringify(existing.get(r.id))===JSON.stringify(r))identical++;else conflicts++;}else{existing.set(r.id,r);added++}}
 // Refuse inconsistent merges, e.g. a new tasting of a locally deleted food.
 return {data:validate({...data,records:[...existing.values()]},catalogue),added,identical,conflicts};
}
export function visibleFoods(data,catalogue){
 const map=new Map(catalogue.map(f=>[f.id,{...f}]));
 for(const r of data.records.filter(r=>r.kind==='food'))if(r.deleted)map.delete(r.id);else map.set(r.id,{...map.get(r.id),...r,icon:foodIcon(r,map.get(r.id))});
 return [...map.values()];
}
export function allTastes(data){return data.records.filter(r=>r.kind==='taste'&&!r.deleted).sort((a,b)=>b.date.localeCompare(a.date)||(b.createdAt??'').localeCompare(a.createdAt??'')||a.id.localeCompare(b.id))}
