import { g, s } from './storage.js';
import { MODULES, LESSONS } from './curriculum.js';

export var INTERVALS=[1*86400000,3*86400000,7*86400000,14*86400000];

export function todayKey(){return new Date().toISOString().slice(0,10);}
export function ensureSkill(p,id,name,mod,type,signal){
  if(!p[id])p[id]={id:id,name:name,module:mod,type:type,signal:signal,stage:0,nextReview:Date.now(),independent:0,assisted:0,miss:0,lastAdvance:''};
  return p[id];
}
export function progress(){return g('progress',{});}
export function attempts(){return g('attempts',[]);}
export function saveProgress(p){s('progress',p);return p;}
export function saveAttempts(a){s('attempts',a);return a;}
export function scheduleSkill(sk,outcome){
  var now=Date.now(),tk=todayKey();
  if(outcome==='independent'){
    sk.independent++;
    if(sk.lastAdvance!==tk){sk.stage=Math.min(sk.stage+1,4);sk.lastAdvance=tk;}
    sk.nextReview=now+INTERVALS[Math.max(0,sk.stage-1)];
  } else if(outcome==='assisted'){
    sk.assisted++;sk.nextReview=now+INTERVALS[0];
  } else {
    sk.stage=Math.max(0,sk.stage-1);sk.miss++;sk.nextReview=now+INTERVALS[0];sk.lastAdvance=tk;
  }
  return sk;
}
export function recordAttempt(skillId,lessonId,gameId,type,outcome,score,signal,hint,reading){
  var p=progress(),sk=ensureSkill(p,skillId,'','','',signal);
  scheduleSkill(sk,outcome);
  var a=attempts();
  a.push({id:String(Math.random()).slice(2),ts:Date.now(),skillId:skillId,lessonId:lessonId,gameId:gameId,type:type,outcome:outcome,score:score||0,signal:signal,hint:!!hint,reading:!!reading});
  saveAttempts(a);saveProgress(p);
  return sk;
}
export function dueSkills(){
  var p=progress(),now=Date.now(),out=[];for(var id in p){if(p[id].nextReview<=now)out.push(p[id]);}
  out.sort(function(a,b){return a.nextReview-b.nextReview;});return out;
}
export function nextReviewDate(){
  var p=progress(),d=Infinity,id=null;for(var k in p){if(p[k].nextReview<d){d=p[k].nextReview;id=k;}}
  return {date:d===Infinity?null:d,id:id};
}
export function signalCounts(skill){
  var a=attempts(),r={recognition:0,recalled:0,retained:0,usedInContext:0};for(var i=0;i<a.length;i++){if(a[i].skillId===skill.id&&r.hasOwnProperty(a[i].signal)&&a[i].outcome!=='miss')r[a[i].signal]++;}
  return r;
}
export function skillName(id){var sk=progress()[id];return sk?sk.name:id;}
export function moduleOf(id){for(var i=0;i<MODULES.length;i++){if(MODULES[i].id===id)return MODULES[i];}return null;}
export function lessonOf(id){for(var i=0;i<LESSONS.length;i++){if(LESSONS[i].id===id)return LESSONS[i];}return null;}
export function lessonStatuses(){return g('lessonStatuses',{});}
export function setLessonStatus(id,status){var m=lessonStatuses();m[id]=status;s('lessonStatuses',m);return m;}
export function getLessonStatus(id){var m=lessonStatuses();return m[id]||'not-started';}
