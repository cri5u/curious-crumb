import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogue} from '../docs/catalogue.js';
import {KEY,VERSION,blank,validate,update,merge,exportData,allTastes,allMeals,adventureCount,mealForTaste,mealTastes,saveMeal,groupTastings,removeMeal,removeTastings,tastingStats,sortFoods} from '../docs/model.js';
const date='2026-12-24',later='2026-12-25';
const id=n=>'12345678-1234-4234-8234-'+String(n).padStart(12,'0');
const seq=(n=100)=>()=>id(n++);
const taste=(n,foodId,dateOverride=date)=>({id:id(n),kind:'taste',foodId:'food:'+foodId,date:dateOverride,notes:'note '+n,deleted:false});
const mealDetails={date,name:'Lunch',notes:'Shared note',ingredients:[{foodId:'food:egg',notes:'Egg note'},{foodId:'food:carrot',notes:''}]};
const create=()=>saveMeal(blank(),mealDetails,catalogue,seq());
test('v1 records migrate losslessly without guessing meals; v3 uses same key, rejects unsupported versions',()=>{
 const legacy={format:'curious-crumb',version:1,records:[taste(1,'egg'),{...taste(2,'carrot'),deleted:true}]};
 const migrated=validate(legacy,catalogue);assert.equal(KEY,'curious-crumb:local:v1');assert.equal(VERSION,3);assert.equal(migrated.version,3);assert.deepEqual(migrated.records,legacy.records);assert.equal(allMeals(migrated).length,0);
 assert.deepEqual(merge(blank(),migrated,catalogue).data,migrated);
 assert.throws(()=>validate({...legacy,version:4},catalogue));
});
test('meal creates one tasting per unique ingredient and one explicit meal, with shared and individual notes',()=>{
 const s=create(),[m]=allMeals(s);assert.equal(allTastes(s).length,2);assert.equal(m.notes,'Shared note');assert.equal(m.name,'Lunch');assert.equal(mealTastes(s,m)[0].notes,'Egg note');assert.equal(mealForTaste(s,m.tasteIds[0]).id,m.id);
 assert.deepEqual(merge(blank(),validate(JSON.parse(JSON.stringify(exportData(s))),catalogue),catalogue).data,s);
 assert.equal(merge(s,s,catalogue).identical,3);
 assert.throws(()=>saveMeal(blank(),{...mealDetails,ingredients:[mealDetails.ingredients[0],mealDetails.ingredients[0]]},catalogue,seq()));
 assert.throws(()=>saveMeal(blank(),{...mealDetails,ingredients:[]},catalogue,seq()));
});
test('edit meal retains member IDs, moves dates, adds and removes ingredients atomically',()=>{
 const s=create(),[m]=allMeals(s),[egg,carrot]=mealTastes(s,m);
 const edited=saveMeal(s,{id:m.id,date:later,name:'New name',notes:'New note',ingredients:[{foodId:egg.foodId,tasteId:egg.id,notes:'new egg note'},{foodId:'food:banana',notes:'new banana'}]},catalogue,seq(200));
 const newMeal=allMeals(edited)[0];assert.equal(newMeal.id,m.id);assert.equal(newMeal.createdAt,m.createdAt);assert.equal(newMeal.date,later);
 const newEgg=mealTastes(edited,newMeal).find(t=>t.foodId===egg.foodId);assert.equal(newEgg.id,egg.id);assert.equal(newEgg.createdAt,egg.createdAt);assert.equal(newEgg.date,later);assert.equal(newEgg.notes,'new egg note');
 assert.equal(edited.records.find(t=>t.id===carrot.id).deleted,true);assert.equal(allTastes(edited).length,2);
 assert.throws(()=>saveMeal(s,{id:m.id,...mealDetails,ingredients:[{foodId:'food:banana',tasteId:egg.id}]},catalogue,seq()));
});
test('group manually preserves original tasting records, only same-day distinct ungrouped foods',()=>{
 const old=update(blank(),[taste(1,'egg'),taste(2,'carrot'),taste(3,'egg'),taste(4,'banana',later)],catalogue);
 const s=groupTastings(old,[id(1),id(2)],{date,name:'Actual lunch'},catalogue,seq());
 assert.deepEqual(s.records.slice(0,4),old.records);assert.equal(allTastes(s).length,4);assert.equal(allMeals(s).length,1);
 for(const ids of [[id(1),id(2)],[id(3),id(4)],[id(3)]])assert.throws(()=>groupTastings(s,ids,{date},catalogue,seq(200)));
 assert.throws(()=>groupTastings(old,[id(1),id(3)],{date},catalogue,seq()));
 const ungrouped=removeMeal(s,allMeals(s)[0].id,catalogue,true);assert.deepEqual(allTastes(ungrouped),allTastes(old));assert.equal(allMeals(ungrouped).length,0);assert.equal(merge(ungrouped,s,catalogue).data.records.find(r=>r.kind==='meal').deleted,true);
});
test('delete meal and ingredient/custom-food removal maintain counts and tombstones; stale backups never resurrect',()=>{
 const s=create(),[m]=allMeals(s);
 const partial=removeTastings(s,[m.tasteIds[0]],catalogue);assert.equal(allMeals(partial)[0].tasteIds.length,1);assert.equal(allTastes(partial).length,1);
 const empty=removeTastings(partial,[m.tasteIds[1]],catalogue);assert.equal(allMeals(empty).length,0);assert.equal(allTastes(empty).length,0);
 const deleted=removeMeal(s,m.id,catalogue);assert.equal(allMeals(deleted).length,0);assert.equal(allTastes(deleted).length,0);assert.equal(merge(deleted,s,catalogue).data.records.every(r=>r.deleted),true);
 const custom={id:'custom:'+id(50),kind:'food',name:'Custom',category:'Other',deleted:false};
 const withCustom=saveMeal(update(blank(),[custom],catalogue),{...mealDetails,ingredients:[{foodId:custom.id}]},catalogue,seq());
 const removed=removeTastings(withCustom,allTastes(withCustom).map(t=>t.id),catalogue,[{...custom,deleted:true}]);assert.equal(allMeals(removed).length,0);assert.equal(allTastes(removed).length,0);
});
test('malformed, dangling, wrong-date, duplicate memberships and conflicting merges rejected atomically',()=>{
 const s=create(),[m]=allMeals(s);
 for(const bad of [{...m,tasteIds:[]},{...m,tasteIds:[id(999)]},{...m,date:later},{...m,tasteIds:[m.tasteIds[0],m.tasteIds[0]]},{...m,notes:'x'.repeat(2001)}])assert.throws(()=>validate({...s,records:s.records.map(r=>r.id===m.id?bad:r)},catalogue));
 assert.throws(()=>validate({...s,records:[...s.records,{...m,id:id(999)}]},catalogue));
 const older=update(blank(),[taste(1,'egg'),taste(2,'carrot')],catalogue);
 const grouped=groupTastings(older,[id(1),id(2)],{date},catalogue,seq());
 const edited=update(older,[{...taste(1,'egg'),date:later}],catalogue);
 assert.throws(()=>merge(edited,grouped,catalogue));assert.equal(allMeals(edited).length,0);
});
test('sorting by frequency and dates uses tasting records only, ties alphabetical and never-tried last in recency',()=>{
 const fs=['apple','banana','carrot','egg'].map(x=>catalogue.find(f=>f.id==='food:'+x));
 const stats=tastingStats([taste(1,'banana'),taste(2,'banana',later),taste(3,'carrot'),taste(4,'egg',later),{...taste(5,'apple'),deleted:true}]);
 const order=mode=>sortFoods(fs,stats,mode).map(f=>f.name);
 assert.deepEqual(order('az'),['Apple','Banana','Carrot','Egg']);
 assert.deepEqual(order('least'),['Apple','Carrot','Egg','Banana']);
 assert.deepEqual(order('most'),['Banana','Carrot','Egg','Apple']);
 assert.deepEqual(order('recent'),['Banana','Egg','Carrot','Apple']);
 assert.deepEqual(order('oldest'),['Carrot','Banana','Egg','Apple']);
});

test('adventure count treats separate same-day meals and standalone tastings independently, without changing records',()=>{
 const old=update(blank(),[taste(1,'egg'),taste(2,'egg'),taste(3,'carrot'),{...taste(4,'banana'),deleted:true}],catalogue);
 assert.equal(adventureCount(blank()),0);assert.equal(adventureCount(old),3);
 const grouped=groupTastings(old,[id(1),id(3)],{date,name:'Breakfast'},catalogue,seq());
 assert.equal(adventureCount(grouped),2);assert.equal(allTastes(grouped).length,3);
 const lunch=saveMeal(grouped,mealDetails,catalogue,seq(200));
 const snack=saveMeal(lunch,{...mealDetails,name:'Snack',ingredients:[{foodId:'food:banana'}]},catalogue,seq(300));
 assert.equal(adventureCount(snack),4);assert.equal(allMeals(snack).length,3);assert.equal(allTastes(snack).length,6);
 const snapshot=JSON.stringify(snack);assert.equal(adventureCount(snack),4);assert.equal(JSON.stringify(snack),snapshot);
 const restored=merge(blank(),validate(JSON.parse(JSON.stringify(exportData(snack))),catalogue),catalogue).data;
 assert.equal(adventureCount(restored),4);assert.deepEqual(restored,snack);
 const breakfast=allMeals(restored).find(m=>m.name==='Breakfast'),ungrouped=removeMeal(restored,breakfast.id,catalogue,true);
 assert.equal(adventureCount(ungrouped),5);assert.equal(allTastes(ungrouped).length,6);
 const deleted=removeMeal(ungrouped,allMeals(ungrouped).find(m=>m.name==='Snack').id,catalogue);
 assert.equal(adventureCount(deleted),4);assert.equal(allTastes(deleted).length,5);
 assert.equal(adventureCount(merge(deleted,restored,catalogue).data),4);
});
test('editing or removing an ingredient leaves the adventure count unchanged until the final ingredient is deleted',()=>{
 const s=create(),[m]=allMeals(s);assert.equal(adventureCount(s),1);
 const partial=removeTastings(s,[m.tasteIds[0]],catalogue);assert.equal(adventureCount(partial),1);
 assert.equal(adventureCount(removeTastings(partial,[m.tasteIds[1]],catalogue)),0);
 const edited=saveMeal(s,{id:m.id,date:later,name:'Edited',ingredients:mealTastes(s,m).map(t=>({foodId:t.foodId,tasteId:t.id,notes:t.notes}))},catalogue,seq(200));
 assert.equal(adventureCount(edited),1);
});
