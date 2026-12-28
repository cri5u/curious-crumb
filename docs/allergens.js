// EU Annex II categories, not an exhaustive list of substances that can cause reactions.
// Source: https://food.ec.europa.eu/food-safety/campaign-2026/allergies_en
export const ALLERGENS=Object.freeze({
 gluten:'Gluten cereals',crustaceans:'Crustaceans',eggs:'Eggs',fish:'Fish',
 peanuts:'Peanuts',soy:'Soy',milk:'Milk',nuts:'Tree nuts',celery:'Celery',
 mustard:'Mustard',sesame:'Sesame',sulphites:'Sulphites',lupin:'Lupin',molluscs:'Molluscs'
});
const known=new Map(),check=new Map();
const add=(map,key,names)=>{for(const name of names.split('|'))map.set('food:'+name,[...(map.get('food:'+name)??[]),key])};
add(known,'gluten','barley|bulgur|oats|rye|spelt|wheat');
add(check,'gluten','bread|couscous|pasta|semolina');
add(known,'crustaceans','crab|shrimp');
add(known,'eggs','egg');add(check,'eggs','pasta');
add(known,'fish','anchovy|cod|haddock|herring|mackerel|plaice|salmon|sardine|sea-bass|sole|trout|tuna');
add(known,'peanuts','peanut');
add(known,'soy','edamame|soybean|tofu');add(check,'soy','tempeh');
add(known,'milk','butter|cheddar|cottage-cheese|cow-milk|feta|goat-cheese|gouda|greek-yoghurt|kefir|mozzarella|plain-yoghurt|quark|ricotta');
add(known,'nuts','almond|brazil-nut|cashew|hazelnut|macadamia|pecan|pistachio|walnut');
add(known,'celery','celery');add(known,'sesame','sesame|tahini');
add(known,'lupin','lupin');add(known,'molluscs','mussel');
// Variable prepared foods require checking the actual ingredients; no blanket sulphite claim.
export function allergenInfo(food){
 const tags=new Map();
 for(const key of known.get(food?.id)??[])tags.set(key,'catalogue');
 for(const key of check.get(food?.id)??[])tags.set(key,'check');
 for(const key of food?.allergens??[])tags.set(key,'recorded');
 return [...tags].map(([key,type])=>({key,label:ALLERGENS[key],type}));
}
export function validAllergens(value){
 return Array.isArray(value)&&value.length<=Object.keys(ALLERGENS).length&&new Set(value).size===value.length&&value.every(key=>typeof key==='string'&&Object.hasOwn(ALLERGENS,key));
}
export function tastingSummary(records){
 let first=null,last=null,count=0;
 for(const r of records){if(r.deleted)continue;count++;if(first===null||r.date<first)first=r.date;if(last===null||r.date>last)last=r.date}
 return {count,first,last};
}
