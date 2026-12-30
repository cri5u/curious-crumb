import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogue,EMOJI_OPTIONS} from '../docs/catalogue.js';
import {blank,update,validate,exportData,merge,visibleFoods,KEY,VERSION} from '../docs/model.js';
import {allergenInfo} from '../docs/allergens.js';
// Frozen v0.1.3 food ID baseline: never remove or reuse one of these IDs.
const oldIds=`almond|amaranth|anchovy|apple|apricot|artichoke|asparagus|aubergine|avocado|banana|barley|basil|beef|beetroot|bell-pepper|black-bean|blackberry|blueberry|bok-choy|brazil-nut|bread|broccoli|brussels-sprouts|buckwheat|bulgur|butter|butter-bean|butternut-squash|cabbage|cannellini-bean|cardamom|carrot|cashew|cauliflower|celery|chard|cheddar|cherry|chia-seed|chicken|chickpea|chives|cinnamon|clementine|coconut|cod|coriander|corn|cottage-cheese|courgette|couscous|cow-milk|crab|cranberry|cucumber|cumin|date|dill|dragon-fruit|duck|edamame|egg|fennel|feta|fig|flaxseed|garlic|ginger|goat|goat-cheese|gouda|grape|grapefruit|greek-yoghurt|green-bean|green-lentil|green-pea|guava|haddock|hazelnut|herring|kale|kefir|kidney-bean|kiwi|kohlrabi|lamb|leek|lemon|lettuce|lime|lupin|lychee|macadamia|mackerel|mandarin|mango|melon|millet|mint|mozzarella|mung-bean|mushroom|mussel|nectarine|nutmeg|oats|okra|olive-oil|onion|orange|oregano|papaya|paprika|parsley|parsnip|passion-fruit|pasta|peach|peanut|pear|pecan|persimmon|pine-nut|pineapple|pistachio|plaice|plain-yoghurt|plum|polenta|pomegranate|pork|potato|prune|pumpkin|pumpkin-seed|quark|quinoa|rabbit|radish|raspberry|red-cabbage|red-lentil|redcurrant|rice|ricotta|rocket|rosemary|rutabaga|rye|sage|salmon|sardine|sea-bass|semolina|sesame|shrimp|sole|soybean|spelt|spinach|split-pea|strawberry|sunflower-seed|sweet-potato|tahini|tarragon|tempeh|thyme|tofu|tomato|trout|tuna|turkey|turmeric|turnip|vanilla|walnut|watermelon|wheat|white-bean`.split('|').map(id=>'food:'+id);
const get=name=>catalogue.find(f=>f.name===name);
test('catalogue expansion preserves every original ID and has unique names, IDs and picker icons',()=>{
 assert.equal(oldIds.length,181);assert.equal(catalogue.length,256);
 assert.equal(new Set(catalogue.map(f=>f.id)).size,256);
 assert.equal(new Set(catalogue.map(f=>f.name.toLowerCase())).size,256);
 assert(oldIds.every(id=>catalogue.some(f=>f.id===id)));
 assert(catalogue.every(f=>Object.hasOwn(EMOJI_OPTIONS,f.icon)));
});
test('all old built-in tasting records and same-name custom foods survive the expansion, backup and restore',()=>{
 const oldCatalogue=catalogue.filter(f=>oldIds.includes(f.id));
 const custom={id:'custom:12345678-1234-4234-8234-123456789abc',kind:'food',name:'Celeriac',category:'Vegetables',emoji:'🥕',allergens:['celery'],deleted:false};
 const records=[custom,...oldIds.map((foodId,i)=>({kind:'taste',id:'12345678-1234-4234-8234-'+String(i).padStart(12,'0'),foodId,date:'2026-12-20',notes:i===1?'Synthetic test note':'',deleted:i===2})),{kind:'taste',id:'12345678-1234-4234-8234-123456789abd',foodId:custom.id,date:'2026-12-21',notes:'Custom tasting',deleted:false}];
 const previous=update(blank(),records,oldCatalogue,'2026-12-22T00:00:00.000Z');
 assert.equal(KEY,'curious-crumb:local:v1');assert.equal(VERSION,3);
 const restored=validate(JSON.parse(JSON.stringify(exportData(previous))),catalogue);
 assert.deepEqual(restored,previous);assert.deepEqual(merge(blank(),restored,catalogue).data,previous);
 const celeriac=visibleFoods(restored,catalogue).filter(f=>f.name==='Celeriac');assert.equal(celeriac.length,2);
 assert.equal(celeriac.find(f=>f.id===custom.id).icon,'🥕');
 assert.equal(restored.records.find(r=>r.foodId===custom.id).notes,'Custom tasting');
 assert.deepEqual(allergenInfo(celeriac.find(f=>f.id==='food:celeriac')).map(a=>a.key),['celery']);
});
test('new allergen mapping distinguishes explicit ingredients and recipe-dependent reminders',()=>{
 const known={celery:['Celeriac'],mustard:['Mustard','Mustard seed'],nuts:['Almond butter','Cashew butter','Hazelnut butter'],peanuts:['Peanut butter'],sesame:['Sesame oil'],eggs:['Quail egg','Egg noodles'],milk:['Goat milk','Cream cheese','Mascarpone','Parmesan','Emmental','Buttermilk'],fish:['Pollock','Hake','Tilapia','Pangasius','Sea bream'],molluscs:['Squid','Scallop'],gluten:['Rye bread','Wheat bran','Oat bran'],soy:['Soy sauce']};
 const conditional={gluten:['Soba noodles','Egg noodles','Tortilla','Soy sauce','Miso','Wholemeal bread','Pearl couscous'],soy:['Miso'],sesame:['Hummus'],sulphites:['Dried apricot','Dried fig','Dried mango','Raisins']};
 for(const [type,groups] of [['catalogue',known],['check',conditional]])for(const [key,names] of Object.entries(groups))for(const name of names)assert(allergenInfo(get(name)).some(a=>a.key===key&&a.type===type),name+': '+key);
 for(const name of ['Coconut milk','Hemp seed','Poppy seed','Rice noodles','Rice cake','Brown lentil','Fennel seed','Rapeseed oil','Sunflower oil','Coconut oil','Black pepper','Bean sprouts','Broad bean'])assert.deepEqual(allergenInfo(get(name)),[],name);
 // Every new item has exactly the intended tags, including intentionally unlabelled single ingredients.
 for(const f of catalogue.filter(f=>!oldIds.includes(f.id))){
  const expected=[...Object.entries(known).filter(([,names])=>names.includes(f.name)).map(([key])=>key+':catalogue'),...Object.entries(conditional).filter(([,names])=>names.includes(f.name)).map(([key])=>key+':check')].sort();
  assert.deepEqual(allergenInfo(f).map(a=>a.key+':'+a.type).sort(),expected,f.name);
 }
});
