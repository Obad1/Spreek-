import { $, hide, show, esc, g, s, PREFIX } from './storage.js';
import { speak } from './speech.js';
import { VOCAB, CONVERSATIONS, READING } from './knowledge.js';
import { MODULES, BRIEFS, LESSONS } from './curriculum.js';
import { progress, attempts, dueSkills, nextReviewDate, signalCounts, getLessonStatus } from './progress.js';
import { GAMES } from './games.js';
import { state, navigate } from './router.js';
import { renderLesson, saveDraft, restoreDraft } from './lesson-engine.js';
import { renderGameSession } from './renderers.js';
import { lessonOf } from './progress.js';

export function updateNav(){
  document.querySelectorAll('.nav-item').forEach(function(b){b.classList.toggle('active',b.dataset.screen===state.screen);});
  document.querySelectorAll('.nav-bottom').forEach(function(b){b.classList.toggle('active',b.dataset.screen===state.screen);});
}
export function fmtDate(ms){if(!ms)return '—';var d=new Date(ms);return d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});}

export function renderToday(){
  var due=dueSkills(),nr=nextReviewDate();
  $('td-due').textContent=due.length;
  $('td-next-date').textContent=nr.date?fmtDate(nr.date):'—';
  $('td-empty').style.display=due.length?'none':'block';
  var ll=g('lastLesson','00A-A'),les=LESSONS.find(function(l){return l.id===ll;});
  $('td-last').textContent=les?'Continue '+les.module+' — '+les.title:'No lesson started yet — begin with 00A.';
  $('td-continue').onclick=function(){navigate('lesson',{lessonId:ll});};
  $('td-review').onclick=function(){navigate('review-queue');};
  var rec=GAMES.find(function(g){return g.id==='phrase-pairs';});
  $('td-game').textContent=rec?rec.name+' — '+rec.desc:'';
  $('td-play').onclick=function(){navigate('games',{game:'phrase-pairs'});}
}
export function renderCourse(){
  var list=$('course-list');list.innerHTML='';
  var all=[].concat(MODULES).sort(function(a,b){return a.id.localeCompare(b.id);});
  all.forEach(function(mod){
    var card=document.createElement('div');card.className='card item-card';
    var lessons=LESSONS.filter(function(l){return l.module===mod.id;});
    var head=document.createElement('div');head.style.display='flex';head.style.justifyContent='space-between';head.style.alignItems='baseline';
    var title=document.createElement('h2');title.textContent=mod.id+'. '+mod.title+' ('+mod.level+')';
    var badge=document.createElement('span');badge.className='chip';badge.textContent=mod.available?'Available':'Planned';badge.style.fontSize='0.7rem';badge.style.marginLeft='8px';
    var go=document.createElement('button');go.className='btn';go.textContent=mod.available?'Open':'Coming soon';go.disabled=!mod.available;head.appendChild(title);head.appendChild(badge);head.appendChild(go);card.appendChild(head);
    var goal=document.createElement('p');goal.className='hint';goal.textContent=mod.goal;card.appendChild(goal);
    var box=document.createElement('div');box.style.display='none';box.style.paddingTop='8px';box.style.borderTop='1px solid var(--color-border)';box.style.marginTop='8px';
    lessons.forEach(function(les){
      var sk=progress()['skill-'+les.id];
      var ls=getLessonStatus(les.id);
      var stat=ls.charAt(0).toUpperCase()+ls.slice(1);
      if(sk)stat+=' — stage '+sk.stage+(sk.nextReview<=Date.now()?' — due':' — next '+fmtDate(sk.nextReview));
      var row=document.createElement('div');row.className='item-card';row.style.border='none';row.style.padding='8px 0';
      row.innerHTML='<strong>'+les.type+'. '+esc(les.title)+'</strong><p class="hint" style="margin:2px 0">'+esc(les.check?les.check.q:'')+'</p><span class="hint">'+stat+'</span>';
      var b=document.createElement('button');b.className='btn primary';b.style.marginTop='6px';b.textContent='Open';b.onclick=function(){navigate('lesson',{lessonId:les.id});};
      row.appendChild(b);box.appendChild(row);
    });
    card.appendChild(box);
    go.onclick=function(){box.style.display=box.style.display==='none'?'block':'none';go.textContent=box.style.display==='none'?'Open':'Close';};
    list.appendChild(card);
  });
  var br=document.createElement('div');br.className='card';var h=document.createElement('h3');h.textContent='Advanced modules 17—40 (briefs)';br.appendChild(h);
  BRIEFS.forEach(function(b){var r=document.createElement('p');r.className='hint';r.textContent=b.id+'. '+b.title+' — '+b.outcome;br.appendChild(r);});
  list.appendChild(br);
}
export function renderExplore(){
  var list=$('explore-list');list.innerHTML='';
  var envs=[
    {name:'Kitchen',desc:'Food, drinks, utensils and basic actions.',words:'water, melk, brood, thee, koffie'},
    {name:'Supermarket',desc:'Products, prices, quantities and requests.',words:'broodjes, appel, prijs, bon, rekening'},
    {name:'Train station',desc:'Destinations, announcements, times and delays.',words:'station, spoor, trein, vertrek'},
    {name:'Hospital',desc:'Symptoms, appointments and clarification.',words:'buikpijn, keelpijn, dokter, afspraak'},
    {name:'Home',desc:'Rooms, furniture and household objects.',words:'huis, keuken, tuin, tafel, stoel'},
    {name:'Neighbourhood',desc:'Directions, buildings and public services.',words:'bakker, supermarkt, apotheek, rechtdoor'}
  ];
  envs.forEach(function(e){
    var card=document.createElement('div');card.className='card item-card';
    card.innerHTML='<h2 style="margin:0 0 4px">'+esc(e.name)+'</h2><p class="hint" style="margin:0 0 8px">'+esc(e.desc)+'</p><p class="hint" style="margin:0">Vocab: '+esc(e.words)+'</p>';
    list.appendChild(card);
  });
}
export function renderGames(){
  var filter=$('game-filters');filter.innerHTML='';
  var cats=['all'].concat([].concat.apply([],GAMES.map(function(g){return g.category;})).filter(function(v,i,arr){return arr.indexOf(v)===i;}));
  cats.forEach(function(cat){var b=document.createElement('button');b.className='filter-btn'+(state.filter===cat?' active':'');b.textContent=cat==='all'?'All':cat[0].toUpperCase()+cat.slice(1);b.onclick=function(){state.filter=cat;renderGames();};filter.appendChild(b);});
  var list=$('game-list');list.innerHTML='';
  GAMES.forEach(function(g){if(state.filter&&state.filter!=='all'&&g.category!==state.filter)return;
    var card=document.createElement('div');card.className='card item-card';
    card.innerHTML='<h2 style="margin:0 0 4px">'+esc(g.name)+'</h2><p class="hint" style="margin:0 0 8px">'+esc(g.desc)+'</p>';
    g.versions.forEach(function(v){var b=document.createElement('button');b.className='btn';b.textContent=v.title;b.style.marginRight='6px';b.onclick=function(){navigate('game-session',{game:g.id,version:v.id});};card.appendChild(b);});
    list.appendChild(card);
  });
}
export function renderConversations(){
  var list=$('conv-list');list.innerHTML='';
  CONVERSATIONS.forEach(function(c){
    var card=document.createElement('div');card.className='card item-card';
    card.innerHTML='<h2 style="margin:0 0 4px">'+esc(c.title)+'</h2><p class="hint" style="margin:0 0 8px">'+esc(c.goal)+' <span class="chip">'+esc(c.level)+'</span></p><button class="btn primary" style="margin-top:6px">Start</button>';
    card.querySelector('button').onclick=function(){navigate('conversation-session',{convId:c.id});};
    list.appendChild(card);
  });
}
export function renderConversationSession(){
  var conv=CONVERSATIONS.find(function(c){return c.id===state.convId;});if(!conv){navigate('conversations');return;}
  document.body.className='body-conv';
  $('cs-title').textContent=conv.title;
  $('cs-goal').innerHTML='<strong>Goal:</strong> '+esc(conv.goal)+' <span class="chip">'+esc(conv.level)+'</span>';
  var dialogue=$('cs-dialogue');dialogue.innerHTML='';
  conv.turns.forEach(function(t){var d=document.createElement('div');d.className='bubble';d.innerHTML='<span class="who">'+esc(t.speaker)+'</span><span class="text"><span class="dutch-line">'+esc(t.dutch)+'</span>'+(t.meaning?'<span class="mean-line">'+esc(t.meaning)+'</span>':'')+'</span>';dialogue.appendChild(d);});
  var aa=$('cs-answer-area');aa.style.display='none';hide('cs-feedback');hide('cs-model');hide('cs-next');hide('cs-audio-row');
  $('cs-answer').value='';$('cs-hint-text').textContent='';
  var convState={reason:false,symptom:false,duration:false,availability:false,name:false,confirmation:false};
  var convTurnIndex=0;
  var infoKeywords={
    reason:['afspraak','afspraak maken','bel','afspraak te maken'],
    symptom:['buikpijn','keelpijn','hoofdpijn','pijn'],
    duration:['sinds','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag','zondag','gisteren'],
    availability:['kan het','kan ik niet','dinsdag','woensdag','tien uur','half drie','kwart over'],
    name:['ik heet','mijn naam is','sam','lena','ana'],
    confirmation:['dus','precies','ja','bevestig']
  };
  function checkInfo(val,fields){
    var n=norm(val);var found=[];fields.forEach(function(f){if(convState[f])return;var kw=infoKeywords[f]||[];if(kw.some(function(k){return n.indexOf(k)>=0;})){found.push(f);convState[f]=true;}});return found;
  }
  function missingFields(turn){
    var miss=[];(turn.required||[]).forEach(function(f){if(!convState[f])miss.push(f);});return miss;
  }
  function showTurn(){
    var turn=conv.turns[convTurnIndex];if(!turn){renderConversationComplete(conv);return;}
    $('cs-prompt-text').textContent=turn.dutch+' — '+esc(turn.meaning||'');
    show('cs-answer-area');show('cs-audio-row');
    var ab=$('cs-audio');ab.onclick=function(){speak(turn.dutch,function(){$('cs-audio-status').textContent='';});};$('cs-audio-status').textContent='';
    var checked=false;
    $('cs-check').onclick=function(){
      if(checked)return;checked=true;
      var val=$('cs-answer').value;var m=matchAnswer(val,turn.expected);
      var infoOk=true,found=[];
      if(turn.speaker==='Learner'&&turn.required){found=checkInfo(val,turn.required);infoOk=missingFields(turn).length===0;}
      if((m.ok||turn.expected.length===0)&&infoOk){var msg='Accepted — '+esc(turn.outcome);if(found.length>0){msg+='. Communicated: '+found.join(', ');}giveConvFeedback('independent',2,msg,turn);convTurnIndex++;saveConvDraft();setTimeout(showTurn,600);}
      else {var msg='Not quite. '+esc(turn.hint);var miss=missingFields(turn);if(miss.length>0){msg+=' Still needed: '+miss.join(', ')+'.';}giveConvFeedback('miss',0,msg,null);$('cs-retry').style.display='inline-flex';}
    };
    $('cs-retry').onclick=function(){
      checked=false;$('cs-feedback').innerHTML='';$('cs-feedback').className='feedback';$('cs-answer').disabled=false;$('cs-check').disabled=false;$('cs-check').style.display='inline-flex';$('cs-retry').style.display='none';$('cs-answer').value='';$('cs-answer').focus();
    };
    $('cs-next').onclick=function(){convTurnIndex++;saveConvDraft();showTurn();};
  }
  showTurn();
}
function matchAnswer(input,accepted){
  var n=norm(input); if(n==='') return {ok:false};
  for(var i=0;i<accepted.length;i++){ var na=norm(accepted[i]); if(na==='') continue; if(n===na) return {ok:true,matched:accepted[i]}; }
  return {ok:false};
}
function norm(s){return String(s===''||s==null?'':s).toLowerCase().replace(/[.,?!;:'"\(\)]+/g,' ').replace(/\s+/g,' ').trim();}
export function giveConvFeedback(outcome,score,msg,turn){
  var fb=$('cs-feedback');fb.innerHTML='';
  var label=document.createElement('div');label.className=outcome==='independent'?'label-ok':'label-model';label.textContent=outcome==='independent'?'Accepted — independent':'Incorrect — model response';fb.appendChild(label);fb.className='feedback '+(outcome==='independent'?'ok':'model');
  var p=document.createElement('p');p.textContent=msg;fb.appendChild(p);
  if(turn&&turn.m){var m=document.createElement('p');m.innerHTML='<strong>Model:</strong> '+esc(turn.m);fb.appendChild(m);}
  $('cs-next').style.display='inline-flex';$('cs-check').style.display='none';$('cs-answer').disabled=true;$('cs-check').disabled=true;
}
export function renderConversationComplete(conv){
  hide('cs-answer-area');hide('cs-feedback');hide('cs-model');hide('cs-next');hide('cs-audio-row');
  $('cs-dialogue').innerHTML='';
  var c=document.createElement('div');c.className='completion';c.innerHTML='<h2>Conversation complete</h2><p>'+esc(conv.title)+' finished. '+esc(conv.outcome||'')+'</p><button class="btn primary" id="cs-done">Back to conversations</button>';$('cs-dialogue').appendChild(c);
  $('cs-done').onclick=function(){navigate('conversations');};
}
function saveConvDraft(){var ta=$('cs-answer');if(ta&&state.convId)s('draft_conv_'+state.convId,ta.value);}
export function renderVocabulary(){
  var list=$('vocab-list');list.innerHTML='';
  var nb=g('vocabNotebook',{});
  var words=VOCAB.filter(function(v){return nb[v.id]||true;});
  $('vocab-search').oninput=function(){var q=$('vocab-search').value.toLowerCase();list.innerHTML='';words.filter(function(v){return v.dutch.indexOf(q)>=0||v.meaning.indexOf(q)>=0;}).forEach(renderVocabWord);};
  $('vocab-filter-all').onclick=function(){list.innerHTML='';words.forEach(renderVocabWord);};
  $('vocab-filter-book').onclick=function(){list.innerHTML='';words.filter(function(v){return nb[v.id]&&nb[v.id].bookmarked;}).forEach(renderVocabWord);};
  words.forEach(renderVocabWord);
  function renderVocabWord(v){
    var n=nb[v.id]||{};var card=document.createElement('div');card.className='vocab-card';
    var star=n.bookmarked?'?':'?';
    card.innerHTML='<div><span class="vocab-article">'+(v.article?v.article+' ':'')+'</span><span class="vocab-word">'+esc(v.dutch)+'</span> <button class="btn ghost btn-small" style="padding:2px 8px">'+star+'</button></div><div class="translation">'+esc(v.meaning)+'</div><div class="vocab-meta"><span class="chip">'+esc(v.level)+'</span><span class="chip">'+esc(v.topic)+'</span><span class="chip">'+esc(v.wordType)+'</span></div><div class="vocab-example"><span class="dutch">'+esc(v.example)+'</span></div>';
    card.querySelector('button').onclick=function(){n.bookmarked=!n.bookmarked;nb[v.id]=n;s('vocabNotebook',nb);renderVocabulary();};
    list.appendChild(card);
  }
}
export function renderReviewQueue(){
  var list=$('rq-list');list.innerHTML='';
  var due=dueSkills();
  if(!due.length){list.innerHTML='<p class="hint">No reviews due. Next: '+fmtDate(nextReviewDate().date)+'.</p>';return;}
  due.forEach(function(sk){
    var les=lessonOf(sk.id.replace('skill-',''));
    if(!les)return;
    var div=document.createElement('div');div.className='card item-card';
    div.innerHTML='<strong>'+esc(sk.name||sk.id)+'</strong><p class="hint">Stage '+sk.stage+' — due '+fmtDate(sk.nextReview)+'</p><button class="btn primary">Review</button>';
    div.querySelector('button').onclick=function(){navigate('lesson',{lessonId:les.id,reviewing:true});};
    list.appendChild(div);
  });
  $('rq-back').onclick=function(){navigate('today');};
}
export function renderProgress(){
  var list=$('progress-list');list.innerHTML='';
  var p=progress();var any=false;
  for(var id in p){any=true;var sk=p[id];var counts=signalCounts(sk);
    var row=document.createElement('div');row.className='card item-card';
    row.innerHTML='<strong>'+esc(sk.name||id)+'</strong> <span class="hint">stage '+sk.stage+' — '+fmtDate(sk.nextReview)+'</span><p>Recognition '+counts.recognition+' — Recalled '+counts.recalled+' — Retained '+counts.retained+' — Used in context '+counts.usedInContext+'</p>';
    var b=document.createElement('button');b.className='btn';b.textContent='Attempts';b.style.marginTop='6px';
    (function(sk){b.onclick=function(){var a=attempts().filter(function(x){return x.skillId===sk.id;});var d=document.createElement('div');d.className='card';d.innerHTML='<h3>Attempts for '+esc(sk.name||id)+'</h3>'+a.map(function(x){return '<p>'+new Date(x.ts).toLocaleString()+' — '+x.outcome+' — '+x.signal+(x.reading?' — reading-supported':'')+'</p>';}).join('')||'<p class="hint">None yet.</p>';var x=document.createElement('button');x.className='btn ghost';x.textContent='Close';x.onclick=function(){d.remove();};d.appendChild(x);document.body.appendChild(d);};})(sk);
    row.appendChild(b);list.appendChild(row);
  }
  if(!any){list.innerHTML='<p class="hint">No progress yet. Start with 00A.</p>';}
}
export function renderExams(){
  var list=$('exams-list');list.innerHTML='';
  list.innerHTML='<div class="card"><h3>Placement assessment</h3><p class="hint">Short adaptive check: vocabulary, listening, reading, sentence construction.</p><button class="btn primary" id="ex-start">Start placement</button></div>';
  $('ex-start').onclick=function(){navigate('exam-session');};
}
export function renderExamSession(){
  if(!state.examId){state.examId='exam-'+String(Math.random()).slice(2);s('exam_'+state.examId,{q:0,score:0});}
  var ex=g('exam_'+state.examId,{q:0,score:0});
  $('es-title').textContent='Placement Assessment';
  var qbox=$('es-question');qbox.innerHTML='';
  var aa=$('es-answer-area');aa.style.display='none';hide('es-feedback');hide('es-next');$('es-answer').value='';
  var questions=[
    {q:'What is "water" in Dutch?',a:['water']},
    {q:'What is "brood" in English?',a:['bread']},
    {q:'Say "good morning" in Dutch.',a:['goedemorgen']},
    {q:'Say "thank you" in Dutch.',a:['bedankt']},
    {q:'What is "de tafel" in English?',a:['the table']},
    {q:'Say "my name is Ana" in Dutch.',a:['ik heet ana','ik heet Ana']}
  ];
  if(ex.q>=questions.length){qbox.innerHTML='<h2>Placement complete</h2><p>Score: '+ex.score+' of '+questions.length+'.</p><button class="btn primary" id="es-done">Back to Today</button>';$('es-done').onclick=function(){navigate('today');};return;}
  var item=questions[ex.q];qbox.innerHTML='<p><strong>Question '+(ex.q+1)+' of '+questions.length+':</strong> '+esc(item.q)+'</p>';
  show('es-answer-area');$('es-prompt-text').textContent=item.q;
  var checked=false;$('es-check').onclick=function(){
    if(checked)return;checked=true;
    var val=$('es-answer').value;var m=matchAnswer(val,item.a);
    if(m.ok){ex.score++;giveExamFeedback('independent','Correct.');}else{giveExamFeedback('miss','Not quite. Answer: '+esc(item.a[0]));}
    s('exam_'+state.examId,ex);
  };
  $('es-next').onclick=function(){ex.q++;s('exam_'+state.examId,ex);renderExamSession();};
}
function giveExamFeedback(outcome,msg){
  var fb=$('es-feedback');fb.innerHTML='';fb.className='feedback '+(outcome==='independent'?'ok':'model');
  var p=document.createElement('p');p.textContent=msg;fb.appendChild(p);
  $('es-next').style.display='inline-flex';$('es-check').style.display='none';$('es-answer').disabled=true;$('es-check').disabled=true;
}
export function renderSettings(){
  var set=settings();
  $('set-reduced-motion').checked=set.reducedMotion;
  $('set-transcript').checked=set.transcriptDefault!==false;
  $('set-duration').value=set.duration||15;
  $('set-reduced-motion').onchange=function(){var p=settings();p.reducedMotion=this.checked;s('settings',p);setReducedMotion(p.reducedMotion);};
  $('set-transcript').onchange=function(){var p=settings();p.transcriptDefault=this.checked;s('settings',p);};
  $('set-duration').onchange=function(){var p=settings();p.duration=parseInt(this.value)||15;s('settings',p);};
  $('set-export').onclick=function(){var data={progress:g('progress',{}),attempts:g('attempts',[]),vocabNotebook:g('vocabNotebook',{}),lessonStatuses:g('lessonStatuses',{}),settings:set};var blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});var url=URL.createObjectURL(blob);var a=document.createElement('a');a.href=url;a.download='spreek-progress.json';a.click();};
  $('set-clear').onclick=function(){if(confirm('Clear all Spreek data?')){var p=PREFIX;for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(p)===0)localStorage.removeItem(k);}location.reload();}};
  $('set-save-retry')&&($('set-save-retry').onclick=function(){$('set-save-error').classList.add('hide');});
}
function settings(){return g('settings',{reducedMotion:false,transcriptDefault:true,duration:15});}
function setReducedMotion(on){document.body.classList.toggle('reduce-motion',!!on);}
export function renderResults(){
  var r=g('last_result');if(!r){navigate('today');return;}
  $('res-score').textContent=r.score+'%';
  $('res-independent').textContent=r.independent;
  $('res-assisted').textContent=r.assisted;
  $('res-miss').textContent=r.miss;
  $('res-next').textContent=fmtDate(r.nextReview);
  $('res-mistakes').innerHTML='<p class="hint">'+r.miss+' miss(es) in this session. Review them to reset to stage 1 tomorrow.</p>';
  $('res-review-mistakes').onclick=function(){navigate('review-queue');};
  $('res-play-again').onclick=function(){navigate('games',{game:state.gameId});};
  $('res-back-course').onclick=function(){navigate('course');}
}
export function renderOnboarding(){
  showModal('modal-onboard');
  $('ob-start').onclick=function(){
    var p={done:true,lang:$('ob-lang').value,ability:$('ob-ability').value,reason:$('ob-reason').value,duration:$('ob-duration').value};
    s('onboarding',p);hideModal('modal-onboard');navigate('today');
  };
  $('ob-skip').onclick=function(){s('onboarding',{done:true,lang:'English',ability:'Complete beginner',reason:'Personal interest',duration:'15 minutes'});hideModal('modal-onboard');navigate('today');}
}
function showModal(id){$(id).classList.remove('hide');document.body.style.overflow='hidden';}
function hideModal(id){$(id).classList.add('hide');document.body.style.overflow='';}
function onboarding(){return g('onboarding',{done:false});}
