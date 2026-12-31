// Source-linked reference, not a medical dosing or diagnosis engine. Reviewed 2026-12-31.
export const SOURCES=Object.freeze({
 leaflet:"https://www.voedingscentrum.nl/Assets/Uploads/voedingscentrum/Documents/Consumenten/Mijn%20kind%20en%20ik/Eerste%20hapjes/Introductie%20pinda%20en%20ei%20bij%20baby%27s.pdf",
 vc:"https://www.voedingscentrum.nl/nl/zwanger-en-kind/eerste-hapjes/de-eerste-hapjes-vanaf-6-maanden-.aspx",
 nvk:"https://www.nvk.nl/kennisdocument/vroege-introductie-van-hoog-allergene-voeding-bij-zuigelingen-ter-preventie-van-voedselallergie/",
 eczema:"https://richtlijnendatabase.nl/richtlijn/constitutioneel_eczeem/addendum_vroege_introductie_voedingsallergenen_bij_kinderen_met_constitutioneel_eczeem.html",
 canada:"https://www.publichealthontario.ca/-/media/Event-Presentations/26/04/guiding-families-early-allergen-introduction.pdf?hash=5F21DBD840E0929B3B1CF7520B4D430D&rev=1e39bcce04fd4899b00ddc9d9a8a3a28&sc_lang=en#page=17",
 ascia:"https://allergy.org.au/hp/prevention/infant-feeding-guidelines/",
 asciaParents:"https://allergy.org.au/patients/allergy-prevention/ascia-how-to-introduce-solid-foods-to-babies/",
 sydney:"https://www.schn.health.nsw.gov.au/kids-health-hub/kids-nutrition/infant-and-baby-nutrition/introducing-allergens",
 hse:"https://www.hse.ie/babies-children/weaning-eating/allergies-fussy-eating/food-allergies/",
 famp:"https://famp-it.org/earlyfood/current-recommendations-for-early-food-introduction/",
 fampFamily:"https://fampitfamily.org/early-allergen-introduction/",
 diak:"https://www.diakonessenhuis.nl/folders/vroege-introductie-pinda-ei-zuigelingen",
 reaction:"https://www.thuisarts.nl/allergie/mijn-kind-heeft-voor-eerst-ernstige-allergische-reactie"
});
const target=(name,ids,extra={})=>({name,foodIds:ids.split('|').map(s=>'food:'+s),...extra});
const canadianSteps=['Tiny taste, then ¼ tsp after 15 min if well','¼ tsp, then 1–2 tsp after 15 min if well','Age-appropriate amount, following baby’s appetite'];
const canadian=(id,form,serving='')=>({introFood:'food:'+id,steps:canadianSteps,form,serving,source:'canada'});
const nut=(name,ids,id)=>target(name,ids,canadian(id,'Single-nut smooth paste, thinned into familiar food (or finely ground and mixed); never whole nuts','FAMP-IT example for nut butter: around 2 tsp twice weekly, gradually as ready; not a dose for every individual nut.'));
const fish=(name,id)=>target(name,id,canadian(id,'Fully cooked, boneless, mashed or finely flaked low-mercury fish','FAMP-IT example: baby-palm-sized age-appropriate portion, weekly or fortnightly; ASCIA advises at least weekly.'));
export const TARGETS=Object.freeze({
 peanut:target('Peanut','peanut|peanut-butter',{form:'Smooth, unsalted, unsweetened peanut butter, thinned into a suitable familiar food',introFood:'food:peanut-butter',steps:['½ tsp','1 tsp','3 tsp'],weekly:'3 tsp smooth peanut butter',split:'Optional split: 1½ tsp on each of two days.',source:'leaflet'}),
 egg:target('Hen’s egg','egg',{form:'Finely mashed hard-boiled hen’s egg or thoroughly cooked scrambled egg (never raw)',introFood:'food:egg',steps:['1 tsp','1 tbsp','2 tbsp'],weekly:'½ well-cooked hen’s egg',split:'Optional split: ¼ egg on each of two days.',source:'leaflet'}),
 almond:nut('Almond','almond|almond-butter','almond-butter'), 'brazil-nut':nut('Brazil nut','brazil-nut','brazil-nut'), cashew:nut('Cashew','cashew|cashew-butter','cashew-butter'), hazelnut:nut('Hazelnut','hazelnut|hazelnut-butter','hazelnut-butter'), macadamia:nut('Macadamia','macadamia','macadamia'), pecan:nut('Pecan','pecan','pecan'), pistachio:nut('Pistachio','pistachio','pistachio'), walnut:nut('Walnut','walnut','walnut'), 'pine-nut':nut('Pine nut','pine-nut','pine-nut'),
 milk:target('Cow’s milk foods','cow-milk|plain-yoghurt|greek-yoghurt|quark|kefir|cottage-cheese|cheddar|gouda|buttermilk|ricotta|mozzarella|cream-cheese|mascarpone|parmesan|emmental',canadian('plain-yoghurt','Plain pasteurised yoghurt; cow’s milk is not a main drink before age one','FAMP-IT example: gradually toward 4 tbsp plain whole-milk yoghurt 2–3 times weekly.')),
 wheat:target('Wheat','wheat|wheat-bran|bulgur',canadian('wheat','Soft cooked wheat cereal or finely mashed cooked wheat','Regular age-appropriate servings; no established dose.')),
 soy:target('Soy','soybean|edamame|tofu|tempeh',canadian('tofu','Soft plain mashed tofu or puréed cooked soybeans','Regular age-appropriate servings; no established dose.')),
 sesame:target('Sesame','sesame|tahini',canadian('tahini','Smooth tahini thinned into familiar food','FAMP-IT example: around 2 tsp tahini twice weekly, gradually as ready.')),
 celery:target('Celery','celery|celeriac'), mustard:target('Mustard','mustard|mustard-seed'), lupin:target('Lupin','lupin'), salmon:fish('Salmon','salmon'),cod:fish('Cod','cod'),
 shrimp:target('Shrimp','shrimp',canadian('shrimp','Fully cooked, peeled and finely mashed shrimp','FAMP-IT example: baby-palm-sized age-appropriate portion, weekly or fortnightly; ASCIA advises at least weekly.')),
 ...Object.fromEntries('barley|oats|rye|spelt|quail-egg|anchovy|haddock|herring|mackerel|plaice|sardine|sea-bass|sole|trout|tuna|pollock|hake|tilapia|pangasius|sea-bream|crab|mussel|squid|scallop'.split('|').map(id=>[id,target(id[0].toUpperCase()+id.slice(1).replaceAll('-',' '),id)]))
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
 const items=confirmedIntakes(data,plan.target,today).filter(r=>r.date>=plan.since&&(r.step>0||r.logged===true));
 const days=[],first=plan.startStep??1;
 for(let step=first;step<=3;step++){
  const previous=days.at(-1),match=items.find(r=>(r.logged===true||r.step===step)&&(!previous||r.date===plusDays(previous,1)));
  if(!match)break;days.push(match.date);
 }
 return days;
}
// Only newly created, directly mapped tastes under an active plan are added. Never backfill.
export function newExposureRecords(before,after,today){
 const oldIds=new Set(before.records.map(r=>r.id)),existing=new Set(after.records.map(r=>r.id)),out=[];
 for(const t of after.records.filter(r=>r.kind==='taste'&&!r.deleted&&!oldIds.has(r.id)&&r.date<=today)){
  for(const key of targetForFood(t.foodId)){
   const p=planFor(after,key),id=intakeId(key,t.id);
   if(!p||p.phase==='paused'||t.date<p.since||existing.has(id))continue;
   out.push({id,kind:'allergenIntake',target:key,tasteId:t.id,foodId:t.foodId,date:t.date,amount:'',step:0,logged:true,deleted:false});
  }
 }
 return out;
}
// Pure derived reminder feed for local UI now and a future opt-in notification adapter.
// Never emits instructions to catch up, dose, or assume a missed record means a missed feed.
export function reminder(data,plan,today){
 if(!plan||plan.deleted||plan.phase==='paused')return {state:'paused',due:false};
 if(plan.phase==='intro'){
  const days=introductionProgress(data,plan,today),step=days.length+(plan.startStep??1);
  if(step===4)return {state:'review',due:true,step};
  const next=days.length?plusDays(days.at(-1),1):plan.since;
  return {state:days.length&&today>next?'gap':today>=next?'intro':'upcoming',due:today>=next,step,next};
 }
 const items=confirmedIntakes(data,plan.target,today).filter(i=>i.date>=plan.since),last=items.at(-1)?.date;
 const next=last?plusDays(last,plan.interval):plan.since;
 return {state:today>=next?'check-in':'upcoming',due:today>=next,next,last};
}
export function reminderFeed(data,today){return data.records.filter(r=>r.kind==='allergenPlan'&&!r.deleted&&r.phase!=='paused').map(p=>({target:p.target,...reminder(data,p,today)}))}
