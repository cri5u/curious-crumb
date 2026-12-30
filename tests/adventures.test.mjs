import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogue} from '../docs/catalogue.js';
import {KEY,VERSION,blank,validate,update,merge,exportData,allTastes,allMeals,allAdventures,adventureCount,adventureForTaste,adventureName,mealTastes,saveAdventure,removeAdventure,saveMeal} from '../docs/model.js';
const date='2026-12-24',later='2026-12-25',id=n=>'12345678-1234-4234-8234-'+String(n).padStart(12,'0'),seq=(n=100)=>()=>id(n++);
const taste=(n,foodId)=>({kind:'taste',id:id(n),foodId:'food:'+foodId,date,notes:'Original note '+n,deleted:false});
const base=()=>validate({format:'curious-crumb',version:1,records:[taste(1,'egg'),taste(2,'banana')]},catalogue);
const ingredient=(t)=>({foodId:t.foodId,tasteId:t.id,notes:t.notes});
test('legacy standalone and stored meals expose consistent adventure views without changing records or grouping dates',()=>{
 const old=base();const copy=JSON.stringify(old);
 const a=allAdventures(old);assert.equal(a.length,2);assert.equal(adventureCount(old),2);assert.equal(a[0].kind,'standalone');assert.deepEqual(a[0].tasteIds,[id(1)]);assert.equal(adventureForTaste(old,id(2)).id,id(2));assert.equal(JSON.stringify(old),copy);
 const next=saveMeal(old,{date,name:'Custom lunch',ingredients:[{foodId:'food:egg'},{foodId:'food:carrot'}]},catalogue,seq());assert.equal(allAdventures(next).length,3);assert.equal(allTastes(next).length,4);assert.equal(allAdventures(next).find(a=>a.kind==='meal').name,'Custom lunch');
 assert.equal(adventureCount(next),3);assert.equal(VERSION,3);assert.equal(KEY,'curious-crumb:local:v1');
});
test('simple single edits keep the original taste ID, notes, date and count, no meal record required',()=>{
 const old=base(),t=old.records[0];const result=saveAdventure(old,{id:t.id,date:later,name:'',notes:'',ingredients:[{...ingredient(t),notes:'Edited'}]},catalogue,seq());
 assert.equal(result.id,t.id);assert.equal(allMeals(result.data).length,0);assert.equal(adventureCount(result.data),2);assert.equal(result.data.records[0].date,later);assert.equal(result.data.records[0].notes,'Edited');assert.deepEqual(result.data.records[1],old.records[1]);
});
test('explicitly editing standalone to add ingredients or a custom name promotes it atomically, retaining original ID and notes',()=>{
 const old=base(),t=old.records[0],r=saveAdventure(old,{id:t.id,date,name:'Sunday lunch',notes:'Shared',ingredients:[ingredient(t),{foodId:'food:carrot',notes:'Carrot note'}]},catalogue,seq());
 assert.equal(allMeals(r.data).length,1);assert.equal(adventureCount(r.data),2);assert.equal(allTastes(r.data).length,3);
 const a=allAdventures(r.data).find(x=>x.id===r.id);assert.equal(a.name,'Sunday lunch');assert.equal(a.notes,'Shared');assert.equal(mealTastes(r.data,a)[0].id,t.id);assert.equal(mealTastes(r.data,a)[0].notes,t.notes);assert.deepEqual(r.data.records.find(x=>x.id===id(2)),old.records[1]);
 const restored=merge(blank(),validate(JSON.parse(JSON.stringify(exportData(r.data))),catalogue),catalogue).data;assert.deepEqual(restored,r.data);assert.equal(adventureCount(merge(restored,old,catalogue).data),2);
 const named=saveAdventure(old,{id:t.id,date,name:'Just egg',ingredients:[ingredient(t)]},catalogue,seq());assert.equal(allMeals(named.data).length,1);assert.equal(adventureCount(named.data),2);assert.equal(allTastes(named.data).length,2);
});
test('automatic names derive from ingredients, custom names take precedence and clearing restores automatic',()=>{
 assert.equal(adventureName('',['Egg']),'Egg');assert.equal(adventureName('',['Egg','Carrot']),'Egg & Carrot');assert.equal(adventureName('',['Egg','Carrot','Banana','Butter']),'Egg, Carrot + 2 more');assert.equal(adventureName('Lunch',['Egg','Carrot']),'Lunch');assert.equal(adventureName('  ',['Egg']),'Egg');
 const old=base(),t=old.records[0],r=saveAdventure(old,{id:t.id,date,name:'Lunch',ingredients:[ingredient(t),{foodId:'food:carrot'}]},catalogue,seq());
 const a=allAdventures(r.data).find(x=>x.id===r.id),updated=saveAdventure(r.data,{id:a.id,date,name:'',notes:'',ingredients:mealTastes(r.data,a).map(ingredient)},catalogue,seq(200));
 assert.equal(updated.id,a.id);assert.equal(allAdventures(updated.data).find(x=>x.id===a.id).name,'');assert.equal(adventureName('',mealTastes(updated.data,a).map(t=>catalogue.find(f=>f.id===t.foodId).name)),'Egg & Carrot');
});
test('deletion removes standalone or explicit adventure tasting records, and backup merge never resurrects them',()=>{
 const old=base(),single=removeAdventure(old,id(1),catalogue);assert.equal(adventureCount(single),1);assert.equal(allTastes(single).length,1);assert.equal(adventureCount(merge(single,old,catalogue).data),1);
 const r=saveAdventure(old,{id:id(1),date,name:'',ingredients:[ingredient(old.records[0]),{foodId:'food:carrot'}]},catalogue,seq());
 const deleted=removeAdventure(r.data,r.id,catalogue);assert.equal(adventureCount(deleted),1);assert.equal(allTastes(deleted).length,1);assert.equal(adventureCount(merge(deleted,r.data,catalogue).data),1);
 assert.throws(()=>saveAdventure(old,{id:id(3),date,ingredients:[{foodId:'food:egg'}]},catalogue,seq()));
 assert.throws(()=>saveAdventure(old,{id:id(1),date,ingredients:[ingredient(old.records[1])]},catalogue,seq()));
});
test('manual single without custom metadata uses same standalone representation as quick logging',()=>{
 const r=saveAdventure(blank(),{date,name:'',notes:'',ingredients:[{foodId:'food:egg',notes:'note'}]},catalogue,seq());
 assert.equal(allMeals(r.data).length,0);assert.equal(allTastes(r.data).length,1);assert.equal(allAdventures(r.data)[0].id,r.id);assert.equal(adventureCount(r.data),1);
});
