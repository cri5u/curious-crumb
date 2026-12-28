import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogue} from '../docs/catalogue.js';
import {ALLERGENS,allergenInfo,tastingSummary,validAllergens} from '../docs/allergens.js';
import {blank,validate,update,merge,exportData,visibleFoods,allTastes,KEY} from '../docs/model.js';
const get=name=>catalogue.find(f=>f.name===name);
const keys=name=>allergenInfo(get(name)).map(a=>a.key);
const custom={id:'custom:12345678-1234-4234-8234-123456789abc',kind:'food',name:'Test dish',category:'Other',deleted:false};
const taste={id:'12345678-1234-4234-8234-123456789abd',kind:'taste',foodId:custom.id,date:'2026-12-24',notes:'test',deleted:false};
test('EU categories and catalogue mapping distinguish food families, variable recipes and non-listed foods',()=>{
 assert.equal(Object.keys(ALLERGENS).length,14);
 for(const [name,key] of Object.entries({Wheat:'gluten',Oats:'gluten',Crab:'crustaceans',Egg:'eggs',Salmon:'fish',Peanut:'peanuts',Tofu:'soy',Edamame:'soy',Butter:'milk','Goat cheese':'milk',Almond:'nuts',Celery:'celery',Tahini:'sesame',Lupin:'lupin',Mussel:'molluscs'}))assert(keys(name).includes(key),name);
 for(const name of ['Bread','Pasta','Couscous','Semolina','Tempeh'])assert(allergenInfo(get(name)).every(x=>x.type==='check'),name);
 for(const name of ['Amaranth','Buckwheat','Quinoa','Coconut','Pine nut','Butter bean','Green pea','Banana'])assert.deepEqual(keys(name),[],name);
 assert.deepEqual(keys('Pasta'),['gluten','eggs']);
 assert(!keys('Prune').includes('sulphites'));
});
test('all 14 manual tags valid; invalid, duplicate, non-array or prototype keys rejected',()=>{
 assert(validAllergens(Object.keys(ALLERGENS)));
 for(const bad of [null,'milk',['milk','milk'],['unknown'],['constructor'],[12]])assert(!validAllergens(bad));
 for(const bad of [['x'],['milk','milk']])assert.throws(()=>validate({...blank(),records:[{...custom,allergens:bad}]},catalogue));
});
test('v0.1 storage loads without migration; optional labels round-trip and retain IDs, dates, notes and tombstones',()=>{
 const old=update(blank(),[custom,taste],catalogue,'2026-12-28T00:00:00.000Z');
 assert.equal(KEY,'curious-crumb:local:v1');assert.deepEqual(validate(old,catalogue),old);
 const newer=update(old,[{...custom,allergens:['mustard','milk']}],catalogue);
 assert.deepEqual(newer.records.find(r=>r.kind==='taste'),old.records.find(r=>r.kind==='taste'));
 const restored=validate(JSON.parse(JSON.stringify(exportData(newer))),catalogue);
 assert.deepEqual(restored,newer);assert.deepEqual(merge(blank(),restored,catalogue).data,newer);
 assert.deepEqual(allergenInfo(visibleFoods(newer,catalogue).find(f=>f.id===custom.id)).map(a=>a.key),['mustard','milk']);
 const deleted=update(newer,[{...taste,deleted:true}],catalogue);
 assert.equal(merge(deleted,restored,catalogue).data.records.find(r=>r.kind==='taste').deleted,true);
});
test('recorded dates and counts reflect edited and deleted tastings, not tolerance',()=>{
 const list=[taste,{...taste,date:'2026-12-22'},{...taste,date:'2026-12-28',deleted:true},{...taste,date:'2026-12-25'}];
 assert.deepEqual(tastingSummary(list),{count:3,first:'2026-12-22',last:'2026-12-25'});
 assert.deepEqual(tastingSummary([]),{count:0,first:null,last:null});
 assert.deepEqual(tastingSummary(allTastes(update(blank(),[custom,taste],catalogue))),{count:1,first:taste.date,last:taste.date});
});
