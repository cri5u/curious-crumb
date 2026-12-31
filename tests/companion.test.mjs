import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogue} from '../docs/catalogue.js';
import {blank,validate,update,merge,exportData,adventureCount,removeTastings,saveAdventure} from '../docs/model.js';
import {TARGETS,planId,intakeId,confirmedIntakes,introductionProgress,reminder,reminderFeed,plusDays,targetForFood,newExposureRecords} from '../docs/companion.js';
const day='2026-12-24',now='2026-12-24T12:00:00.000Z';
const id=n=>'12345678-1234-4234-8234-'+String(n).padStart(12,'0');
const taste=(n,foodId,date=day)=>({id:id(n),kind:'taste',foodId:'food:'+foodId,date,notes:'',deleted:false});
const plan=(target='peanut',phase='intro',interval=7)=>({id:planId(target),kind:'allergenPlan',target,phase,since:day,interval,deleted:false});
const intake=(t,target='peanut',step=0,amount=step?TARGETS[target].steps[step-1]:'')=>({id:intakeId(target,t.id),kind:'allergenIntake',target,tasteId:t.id,foodId:t.foodId,date:t.date,step,amount,deleted:false});
const save=(s,...rs)=>update(s,rs,catalogue,now);
test('verified reference amounts, exact food IDs and individually tracked nuts',()=>{
 assert.deepEqual(TARGETS.peanut.steps,['½ tsp','1 tsp','3 tsp']);assert.equal(TARGETS.peanut.weekly,'3 tsp smooth peanut butter');
 assert.deepEqual(TARGETS.egg.steps,['1 tsp','1 tbsp','2 tbsp']);assert.equal(TARGETS.egg.weekly,'½ well-cooked hen’s egg');
 for(const [key,target] of Object.entries(TARGETS)){for(const id of target.foodIds)assert(catalogue.some(f=>f.id===id),id);if(['celery','mustard','lupin','quail-egg'].includes(key))assert.equal(target.steps,undefined)}
 assert.deepEqual(targetForFood('food:almond-butter'),['almond']);assert.deepEqual(targetForFood('food:walnut'),['walnut']);assert.deepEqual(targetForFood('food:quail-egg'),['quail-egg']);assert.deepEqual(targetForFood('food:egg-noodles'),[]);
});
test('v1/v2 history and quick logs never imply amounts, confirmation or a plan',()=>{
 const t=taste(1,'peanut-butter'),meal={id:id(2),kind:'meal',name:'',notes:'',date:day,tasteIds:[t.id],deleted:false};
 const old=validate({format:'curious-crumb',version:2,records:[t,meal]},catalogue);
 assert.equal(old.version,4);assert.deepEqual(old.records,[t,meal]);assert.equal(adventureCount(old),1);
 assert.deepEqual(reminderFeed(old,day),[]);assert.deepEqual(confirmedIntakes(old,'peanut',day),[]);
 const p=plan(),s=save(old,p);assert.equal(reminder(s,p,day).step,1);assert.equal(adventureCount(s),1);
});
test('only explicit consecutive dates and exact form advance steps, never time or unknown amounts',()=>{
 const p=plan(),a=taste(1,'peanut-butter'),b=taste(2,'peanut-butter',plusDays(day,1)),c=taste(3,'peanut-butter',plusDays(day,2)),same=taste(4,'peanut-butter');
 let s=save(blank(),p,a,b,c,same,intake(a));
 assert.equal(reminder(s,p,plusDays(day,3)).step,1);
 s=save(s,intake(a,'peanut',1),intake(same,'peanut',2));assert.equal(reminder(s,p,day).state,'upcoming');assert.equal(reminder(s,p,plusDays(day,2)).state,'gap');
 s=save(s,intake(b,'peanut',2),intake(c,'peanut',3));assert.deepEqual(introductionProgress(s,p,plusDays(day,2)),[day,plusDays(day,1),plusDays(day,2)]);assert.equal(reminder(s,p,plusDays(day,2)).state,'review');
 assert.equal(adventureCount(s),4);
 assert.throws(()=>save(s,intake(taste(5,'peanut'),'peanut',1)));
 assert.throws(()=>save(s,{...intake(a,'peanut',1),amount:'unknown'}));
});
test('maintenance is based on explicit dated confirmation, unknown quantity stays unknown and other nuts stay separate',()=>{
 const a=taste(1,'almond'),w=taste(2,'walnut'),p=plan('almond','maintenance',3),q=plan('walnut','maintenance');
 let s=save(blank(),p,q,a,w);assert.equal(reminder(s,p,day).due,true);
 s=save(s,intake(a,'almond'));assert.equal(reminder(s,p,day).due,false);assert.equal(reminder(s,p,plusDays(day,3)).due,true);
 assert.equal(reminder(s,q,day).due,true);assert.equal(confirmedIntakes(s,'almond',day)[0].amount,'');
 assert.deepEqual(confirmedIntakes(s,'walnut',day),[]);
 assert.throws(()=>save(s,plan('celery','intro')));
});
test('editing or removing an adventure invalidates confirmation; split and ordinary edits keep evidence',()=>{
 const t=taste(1,'egg'),p=plan('egg','maintenance');let s=save(blank(),p,t,intake(t,'egg',0,'a taste'));
 s=saveAdventure(s,{id:t.id,date:day,ingredients:[{foodId:t.foodId,tasteId:t.id,notes:'changed'}]},catalogue).data;
 assert.equal(confirmedIntakes(s,'egg',day).length,1);
 s=saveAdventure(s,{id:t.id,date:plusDays(day,1),ingredients:[{foodId:t.foodId,tasteId:t.id}]},catalogue).data;
 assert.equal(confirmedIntakes(s,'egg',plusDays(day,1)).length,0);
 s=save(s,{...t,date:day});assert.equal(confirmedIntakes(s,'egg',day).length,0);
 s=save(s,intake(t,'egg'));s=removeTastings(s,[t.id],catalogue);assert.equal(confirmedIntakes(s,'egg',day).length,0);assert.equal(adventureCount(s),0);
});
test('reaction pause survives backup restoration and conflicting merge; emits no reminder',()=>{
 const p=plan('egg','maintenance'),t=taste(1,'egg'),s=save(blank(),p,t,intake(t,'egg')),paused=save(s,{...p,phase:'paused'});
 const out=validate(JSON.parse(JSON.stringify(exportData(paused))),catalogue);
 assert.deepEqual(out,paused);assert.deepEqual(merge(blank(),out,catalogue).data,paused);
 const merged=merge(s,out,catalogue);assert.equal(merged.paused,1);assert.deepEqual(reminderFeed(merged.data,day),[]);
 assert.deepEqual(reminderFeed(merge(paused,s,catalogue).data,day),[]);assert.equal(reminder(paused,{...p,phase:'paused'},day).due,false);
});
test('merge invalidates stale confirmations rather than moving them to edited dates',()=>{
 const p=plan('egg','maintenance'),t=taste(1,'egg'),original=save(blank(),p,t),backup=save(original,intake(t,'egg')),edited=save(original,{...t,date:plusDays(day,1)});
 const restored=merge(edited,backup,catalogue).data;
 assert.equal(restored.records.find(r=>r.kind==='allergenIntake').deleted,true);
 assert.equal(confirmedIntakes(restored,'egg',plusDays(day,1)).length,0);
});

test('new active-plan logs link automatically, no historic backfill or fabricated amounts, no paused links',()=>{
 const old=taste(1,'almond'),a=taste(2,'almond'),w=taste(3,'walnut'),p=plan('almond','intro'),q=plan('walnut','paused');
 const s=save(blank(),old,p,q),next=save(s,a,w),links=newExposureRecords(s,next,day);
 assert.equal(links.length,1);assert.equal(links[0].tasteId,a.id);assert.equal(links[0].amount,'');assert.equal(links[0].step,0);assert.equal(links[0].logged,true);
 const linked=save(next,...links);assert.equal(reminder(linked,p,day).step,2);assert.equal(reminder(linked,p,plusDays(day,2)).state,'gap');assert.equal(adventureCount(linked),3);
 assert.deepEqual(newExposureRecords(linked,linked,day),[]);
});
test('resume day does not fabricate earlier exposures; v3 explicit quantities and steps survive',()=>{
 const a=taste(1,'egg'),p=plan('egg','intro'),legacy={format:'curious-crumb',version:3,records:[p,a,intake(a,'egg',1)]};
 const migrated=validate(legacy,catalogue);assert.deepEqual(migrated.records,legacy.records);assert.equal(migrated.version,4);
 const resume={...plan('sesame','intro'),startStep:2};let s=save(blank(),resume);
 assert.equal(reminder(s,resume,day).step,2);assert.equal(confirmedIntakes(s,'sesame',day).length,0);
 const t=taste(2,'tahini');const n=save(s,t);s=save(n,...newExposureRecords(s,n,day));assert.equal(reminder(s,resume,day).step,3);
 assert.equal(TARGETS.sesame.source,'canada');assert.equal(TARGETS.sesame.steps.length,3);
});
