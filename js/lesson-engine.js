import { $, hide, show, esc, matchAnswer, g, s } from './storage.js';
import { speak } from './speech.js';
import { recordAttempt, setLessonStatus, getLessonStatus } from './progress.js';
import { lessonOf } from './progress.js';
import { state, navigate } from './router.js';

export var lessonTaskIndex=0;

export function renderLesson(){
  var les=lessonOf(state.lessonId);if(!les)return;
  document.body.className='body-lesson';
  $('les-title').textContent=les.module+'.'+les.type+' — '+esc(les.title);
  setLessonStatus(state.lessonId,'in-progress');
  var sc=$('les-scenario');sc.innerHTML='';
  var saved=g('lessonTaskIndex_'+state.lessonId,0);
  lessonTaskIndex=saved;
  if(les.scene){les.scene.forEach(function(line){var d=document.createElement('div');d.className='item-card';d.innerHTML='<span class="speaker">'+esc(line.speaker)+'</span> <span class="dutch">'+esc(line.text)+'</span>';sc.appendChild(d);});}
  var te=$('les-teach');te.innerHTML='<strong>Teach.</strong> '+esc(les.teach);
  show('les-teach');show('les-scenario');hide('les-question');hide('les-answer-area');hide('les-feedback');hide('les-model');hide('les-next');hide('les-audio-row');
  $('les-answer').value='';$('les-hint-text').textContent='';
  var tasks=les.tasks||[];
  if(lessonTaskIndex>=tasks.length){renderLessonComplete(les);return;}
  var task=tasks[lessonTaskIndex];
  $('les-progress-fill').style.width=Math.round((lessonTaskIndex/tasks.length)*100)+'%';
  $('les-progress-text').textContent='Task '+(lessonTaskIndex+1)+' of '+tasks.length;
  $('les-stage').textContent=task.type;
  var q=$('les-question');q.innerHTML='';
  var aa=$('les-answer-area');aa.style.display='none';
  var audioRow=$('les-audio-row');
  if(task.exerciseType==='audio'||task.exerciseType==='picture'||task.exerciseType==='object'){
    show('les-question');q.innerHTML='<p class="dutch">'+esc(task.prompt)+'</p>';
    show('les-audio-row');
    var ab=$('les-audio');ab.onclick=function(){speak(task.prompt,function(){$('les-audio-status').textContent='';});};$('les-audio-status').textContent='';
    var nxt=document.createElement('button');nxt.className='btn primary';nxt.textContent='I understood — next';nxt.onclick=function(){advanceLesson();};q.appendChild(nxt);
  } else if(task.exerciseType==='recall'||task.exerciseType==='sentence'||task.exerciseType==='writing'||task.exerciseType==='reading'){
    show('les-question');q.innerHTML='<p>'+esc(task.prompt)+'</p>';
    show('les-answer-area');
    $('les-prompt-text').textContent=task.prompt;
    var checked=false;
    $('les-check').onclick=function(){
      if(checked||submitGuard())return;checked=true;
      var val=$('les-answer').value;var m=matchAnswer(val,task.accepted);
      if(m.ok){giveLessonFeedback('independent',2,'Correct — '+esc(task.reason),null,task.model,null,task);setLastLesson(state.lessonId);setLessonStatus(state.lessonId,'completed');}
      else {giveLessonFeedback('miss',0,'Not quite. '+esc(task.hint),task.hint,null,null,task);$('les-retry').style.display='inline-flex';}
    };
    $('les-retry').onclick=function(){
      checked=false;$('les-feedback').innerHTML='';$('les-feedback').className='feedback';$('les-answer').disabled=false;$('les-check').disabled=false;$('les-check').style.display='inline-flex';$('les-retry').style.display='none';$('les-answer').value='';$('les-answer').focus();
    };
    $('les-next').onclick=function(){
      if(task.unseen){showUnseen(task);return;}
      advanceLesson();
    };
  } else {
    show('les-question');q.innerHTML='<p>'+esc(task.prompt)+'</p><button class="btn primary" id="les-gotit">Got it — next</button>';
    $('les-gotit').onclick=function(){advanceLesson();};
  }
}
function submitGuard(){if(state.session&&state.session.submitted)return true;if(state.session)state.session.submitted=true;return false;}
export function giveLessonFeedback(outcome,score,msg,hintTxt,modelTxt,reasonTxt,task){
  var fb=$('les-feedback');fb.innerHTML='';
  var label=document.createElement('div');label.className=outcome==='independent'?'label-ok':outcome==='assisted'?'label-hint':'label-model';
  label.textContent=outcome==='independent'?'Correct — independent':outcome==='assisted'?'Assisted after hint':'Incorrect — model response';
  fb.appendChild(label);fb.className='feedback '+(outcome==='independent'?'ok':outcome==='assisted'?'hint':'model');
  var p=document.createElement('p');p.textContent=msg;fb.appendChild(p);
  if(hintTxt){var h=document.createElement('p');h.className='hint';h.textContent='Hint: '+hintTxt;fb.appendChild(h);}
  if(modelTxt){var m=document.createElement('p');m.innerHTML='<strong>Model:</strong> '+esc(modelTxt);fb.appendChild(m);}
  if(reasonTxt){var r=document.createElement('p');r.textContent='Why: '+reasonTxt;fb.appendChild(r);}
  $('les-next').style.display='inline-flex';$('les-check').style.display='none';
  $('les-answer').disabled=true;$('les-check').disabled=true;
  recordAttempt('skill-'+state.lessonId,state.lessonId,null,'lesson',outcome,score,task.signal,hintTxt!==null,false);
}
export function showUnseen(task){
  $('les-feedback').innerHTML='<div class="item-card"><strong>Unseen task.</strong> '+esc(task.prompt)+'</div><button class="btn ghost" id="les-show-model">Show model</button><div id="les-model" style="display:none;margin-top:6px"><strong>Model:</strong> '+esc(task.model||'')+'</div>';
  $('les-show-model').onclick=function(){$('les-model').style.display='block';};
  $('les-next').textContent='Mark complete';
  $('les-next').onclick=function(){setLessonStatus(state.lessonId,'completed');navigate('course');};
}
export function advanceLesson(){lessonTaskIndex++;s('lessonTaskIndex_'+state.lessonId,lessonTaskIndex);saveDraft();renderLesson();}
export function renderLessonComplete(les){
  setLessonStatus(les.id,'completed');
  $('les-scenario').innerHTML='';$('les-teach').innerHTML='';hide('les-question');hide('les-answer-area');hide('les-feedback');hide('les-model');hide('les-next');hide('les-audio-row');
  $('les-progress-fill').style.width='100%';
  var c=document.createElement('div');c.className='completion';c.innerHTML='<h2>Lesson complete</h2><p>'+esc(les.title)+' finished.</p><button class="btn primary" id="les-done">Back to course</button>';$('les-scenario').appendChild(c);
  $('les-done').onclick=function(){navigate('course');};
}
export function setLastLesson(id){s('lastLesson',id);}
export function saveDraft(){var ta=$('les-answer');if(ta&&state.lessonId)s('draft_'+state.lessonId,ta.value);}
export function restoreDraft(){var ta=$('les-answer');if(ta&&state.lessonId){var v=g('draft_'+state.lessonId,'');if(v!=='')ta.value=v;}var ta2=$('cs-answer');if(ta2&&state.convId){var v2=g('draft_conv_'+state.convId,'');if(v2!=='')ta2.value=v2;}var ta3=$('es-answer');if(ta3&&state.examId){var v3=g('draft_exam_'+state.examId,'');if(v3!=='')ta3.value=v3;}}
