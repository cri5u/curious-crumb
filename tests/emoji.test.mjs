import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogue,EMOJI_OPTIONS,validEmoji,suggestIcon,foodIcon} from '../docs/catalogue.js';
import {allergenInfo} from '../docs/allergens.js';
import {blank,update,validate,visibleFoods,exportData,merge,KEY} from '../docs/model.js';
const get=name=>catalogue.find(f=>f.name===name);
test('all 256 catalogue icons use the curated picker; clear direct matches and conservative family fallbacks',()=>{
 assert.equal(catalogue.length,256);assert(catalogue.every(f=>validEmoji(f.icon)&&Object.hasOwn(EMOJI_OPTIONS,f.icon)));
 for(const [name,icon] of Object.entries({Aubergine:'🍆','Bell pepper':'🫑',Lime:'🍋‍🟩',Garlic:'🧄',Ginger:'🫚',Crab:'🦀',Shrimp:'🦐',Butter:'🧈',Cheddar:'🧀','Cow milk':'🥛',Peanut:'🥜',Almond:'🌰',Amaranth:'🌾',Cauliflower:'🌱',Pasta:'🍝'}))assert.equal(get(name).icon,icon,name);
 assert(!catalogue.some(f=>!['Peanut','Peanut butter'].includes(f.name)&&f.icon==='🥜'));
});
test('offline exact-name aliases and category fallbacks do not guess arbitrary ingredients',()=>{
 assert.equal(suggestIcon('  MĂMĂLIGĂ  ','Other'),'🥣');assert.equal(suggestIcon('aubergine','Other'),'🍆');
 assert.equal(suggestIcon('peanut-free snack','Other'),'🍽️');assert.equal(suggestIcon('Unfamiliar fruit','Fruit'),'🧺');
 assert.equal(suggestIcon('Unknown','constructor'),'🍽️');assert.equal(foodIcon({name:'Other',category:'Other',emoji:'🥣'}),'🥣');
});
test('optional icon survives backup without changing legacy IDs, records or allergen labels; reset works',()=>{
 const f={id:'custom:12345678-1234-4234-8234-123456789abc',kind:'food',name:'Custom dish',category:'Other',allergens:['milk'],deleted:false};
 const t={id:'12345678-1234-4234-8234-123456789abd',kind:'taste',foodId:f.id,date:'2026-12-24',notes:'test',deleted:false};
 const old=update(blank(),[f,t],catalogue);assert.deepEqual(validate(old,catalogue),old);assert.equal(KEY,'curious-crumb:local:v1');
 const newer=update(old,[{...f,emoji:'🥣'}],catalogue);assert.deepEqual(newer.records[1],old.records[1]);
 const restored=merge(blank(),validate(JSON.parse(JSON.stringify(exportData(newer))),catalogue),catalogue).data;
 let food=visibleFoods(restored,catalogue).find(x=>x.id===f.id);assert.equal(food.icon,'🥣');assert.deepEqual(allergenInfo(food).map(a=>a.key),['milk']);
 food=visibleFoods(update(restored,[f],catalogue),catalogue).find(x=>x.id===f.id);assert.equal(food.icon,'🍽️');
 for(const bad of ['','not emoji','<img>',null,{},'constructor'])assert.throws(()=>validate({...blank(),records:[{...f,emoji:bad}]},catalogue));
});

test('custom emoji accepts compound symbols but rejects plain text and multiple icons',()=>{for(const good of ['🧑‍🍳','🇳🇱','1️⃣','🍪'])assert(validEmoji(good));for(const bad of ['a','🍪🍪','🍪text','<b>','1','\u200d'])assert(!validEmoji(bad));});
