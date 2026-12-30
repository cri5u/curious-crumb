// Source-linked reference, not a medical dosing or diagnosis engine. Reviewed 2026-12-30.
export const SOURCES=Object.freeze({
 leaflet:"https://www.voedingscentrum.nl/Assets/Uploads/voedingscentrum/Documents/Consumenten/Mijn%20kind%20en%20ik/Eerste%20hapjes/Introductie%20pinda%20en%20ei%20bij%20baby%27s.pdf",
 vc:"https://www.voedingscentrum.nl/nl/zwanger-en-kind/eerste-hapjes/de-eerste-hapjes-vanaf-6-maanden-.aspx",
 nvk:"https://www.nvk.nl/kennisdocument/vroege-introductie-van-hoog-allergene-voeding-bij-zuigelingen-ter-preventie-van-voedselallergie/",
 eczema:"https://richtlijnendatabase.nl/richtlijn/constitutioneel_eczeem/addendum_vroege_introductie_voedingsallergenen_bij_kinderen_met_constitutioneel_eczeem.html",
 reaction:"https://www.thuisarts.nl/allergie/mijn-kind-heeft-voor-eerst-ernstige-allergische-reactie"
});
const target=(name,ids,extra={})=>({name,foodIds:ids.split('|').map(s=>'food:'+s),...extra});
export const TARGETS=Object.freeze({
 peanut:target('Peanut','peanut|peanut-butter',{form:'Smooth, unsalted, unsweetened peanut butter, thinned into a suitable familiar food',introFood:'food:peanut-butter',steps:['½ tsp','1 tsp','3 tsp'],weekly:'3 tsp smooth peanut butter',split:'Optional split: 1½ tsp on each of two days.'}),
 egg:target('Hen’s egg','egg',{form:'Finely mashed hard-boiled hen’s egg or thoroughly cooked scrambled egg (never raw)',introFood:'food:egg',steps:['1 tsp','1 tbsp','2 tbsp'],weekly:'½ well-cooked hen’s egg',split:'Optional split: ¼ egg on each of two days.'}),
 almond:target('Almond','almond|almond-butter'), 'brazil-nut':target('Brazil nut','brazil-nut'), cashew:target('Cashew','cashew|cashew-butter'), hazelnut:target('Hazelnut','hazelnut|hazelnut-butter'), macadamia:target('Macadamia','macadamia'), pecan:target('Pecan','pecan'), pistachio:target('Pistachio','pistachio'), walnut:target('Walnut','walnut'), 'pine-nut':target('Pine nut','pine-nut'),
 milk:target('Cow’s milk foods','cow-milk|plain-yoghurt|greek-yoghurt|quark|kefir|cottage-cheese|cheddar|gouda|buttermilk|ricotta|mozzarella|cream-cheese|mascarpone|parmesan|emmental'), wheat:target('Wheat','wheat|wheat-bran|bulgur'), soy:target('Soy','soybean|edamame|tofu|tempeh'), sesame:target('Sesame','sesame|tahini'), celery:target('Celery','celery|celeriac'), mustard:target('Mustard','mustard|mustard-seed'), lupin:target('Lupin','lupin'),
 ...Object.fromEntries('barley|oats|rye|spelt|quail-egg|anchovy|cod|haddock|herring|mackerel|plaice|salmon|sardine|sea-bass|sole|trout|tuna|pollock|hake|tilapia|pangasius|sea-bream|crab|shrimp|mussel|squid|scallop'.split('|').map(id=>[id,target(id[0].toUpperCase()+id.slice(1).replaceAll('-',' '),id)]))
});
export const planId=key=>'allergen-plan:'+key;
export const intakeId=(key,tasteId)=>'allergen-intake:'+key+':'+tasteId;
export const targetForFood=id=>Object.keys(TARGETS).filter(k=>TARGETS[k].foodIds.includes(id));
export const planFor=(data,key)=>data.records.find(r=>r.kind==='allergenPlan'&&r.target===key&&!r.deleted);
export function plusDays(date,n){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
// A confirmation attaches to one actual ingredient record and its date. Editing or deleting it
// invalidates confirmation, rather than silently moving evidence to another day.
export function confirmedIntakes(data,key,today){
 const tastes=new Map(data.records.filter(r=>r.kind==='taste'&&!r.deleted).map(t=>[t.id,t]));
 return data.records.filter(r=>r.kind==='allergenIntake'&&!r.deleted&&r.target===key&&r.date<=today&&tastes.get(r.tasteId)?.date===r.date&&tastes.get(r.tasteId)?.foodId===r.foodId).sort((a,b)=>a.date.localeCompare(b.date)||a.step-b.step);
}
export function introductionProgress(data,plan,today){
 const items=confirmedIntakes(data,plan.target,today).filter(r=>r.date>=plan.since&&r.step>0);
 const days=[];
 for(let step=1;step<=3;step++){
  const previous=days.at(-1),match=items.find(r=>r.step===step&&(!previous||r.date===plusDays(previous,1)));
  if(!match)break;days.push(match.date);
 }
 return days;
}
// Pure derived reminder feed for local UI now and a future opt-in notification adapter.
// Never emits instructions to catch up, dose, or assume a missed record means a missed feed.
export function reminder(data,plan,today){
 if(!plan||plan.deleted||plan.phase==='paused')return {state:'paused',due:false};
 if(plan.phase==='intro'){
  const days=introductionProgress(data,plan,today),step=days.length+1;
  if(step===4)return {state:'review',due:true,step};
  const next=days.length?plusDays(days.at(-1),1):plan.since;
  return {state:days.length&&today>next?'gap':today>=next?'intro':'upcoming',due:today>=next,step,next};
 }
 const items=confirmedIntakes(data,plan.target,today).filter(i=>i.date>=plan.since),last=items.at(-1)?.date;
 const next=last?plusDays(last,plan.interval):plan.since;
 return {state:today>=next?'check-in':'upcoming',due:today>=next,next,last};
}
export function reminderFeed(data,today){return data.records.filter(r=>r.kind==='allergenPlan'&&!r.deleted&&r.phase!=='paused').map(p=>({target:p.target,...reminder(data,p,today)}))}
