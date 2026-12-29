import { $, hide, show, setReducedMotion, settings, g, s, PREFIX, KB_VERSION } from './storage.js';
import { state, navigate } from './router.js';
import { renderToday, renderCourse, renderExplore, renderGames, renderConversations, renderConversationSession, renderVocabulary, renderReviewQueue, renderProgress, renderExams, renderExamSession, renderSettings, renderResults, renderOnboarding, updateNav } from './ui.js';
import { renderLesson, saveDraft, restoreDraft } from './lesson-engine.js';
import { renderGameSession } from './renderers.js';
import { dutchVoiceAvailable } from './speech.js';

function render(){
  updateNav();
  if(state.screen==='today'){setScreen('screen-today');document.body.className='body-today';renderToday();}
  else if(state.screen==='course'){setScreen('screen-course');document.body.className='body-course';renderCourse();}
  else if(state.screen==='explore'){setScreen('screen-explore');document.body.className='body-explore';renderExplore();}
  else if(state.screen==='games'){setScreen('screen-games');document.body.className='body-games';renderGames();}
  else if(state.screen==='conversations'){setScreen('screen-conversations');document.body.className='body-conv';renderConversations();}
  else if(state.screen==='conversation-session'){setScreen('screen-conversation-session');document.body.className='body-conv';renderConversationSession();restoreDraft();}
  else if(state.screen==='vocabulary'){setScreen('screen-vocabulary');document.body.className='body-vocab';renderVocabulary();}
  else if(state.screen==='review-queue'){setScreen('screen-review-queue');document.body.className='body-review';renderReviewQueue();}
  else if(state.screen==='progress'){setScreen('screen-progress');document.body.className='body-progress';renderProgress();}
  else if(state.screen==='exams'){setScreen('screen-exams');document.body.className='body-exams';renderExams();}
  else if(state.screen==='exam-session'){setScreen('screen-exam-session');document.body.className='body-exams';renderExamSession();restoreDraft();}
  else if(state.screen==='settings'){setScreen('screen-settings');document.body.className='body-settings';renderSettings();}
  else if(state.screen==='lesson'){setScreen('screen-lesson');document.body.className='body-lesson';renderLesson();restoreDraft();var panel=$('panel');var content=$('panel-content');if(panel&&content){panel.classList.remove('hide');var lt=document.querySelector('#les-title');content.innerHTML='<h3 style="margin-top:0">'+(lt?lt.textContent:'Lesson')+'</h3><p style="font-size:var(--text-sm);color:var(--color-muted)">Objectives, vocabulary and skill information appear here during the lesson.</p>';}else if(panel){panel.classList.add('hide');}}
  else if(state.screen==='game-session'){setScreen('screen-game-session');document.body.className='body-game';renderGameSession();}
  else if(state.screen==='results'){setScreen('screen-results');document.body.className='body-results';renderResults();}
  else {setScreen('screen-today');document.body.className='body-today';renderToday();}
}
function setScreen(id){document.querySelectorAll('.screen').forEach(function(el){el.classList.remove('current');});var el=$(id);if(el){el.classList.add('current');}}
document.addEventListener('DOMContentLoaded',function(){
  var set=settings();setReducedMotion(set.reducedMotion);
  var kbVer=g('kbVersion',0);if(kbVer!==KB_VERSION){s('kbVersion',KB_VERSION);s('progress',{});s('attempts',[]);s('lessonStatuses',{});s('lessonTaskIndex_'+state.lessonId,0);}
  if(!dutchVoiceAvailable){var n=document.createElement('div');n.className='notice notice-warn';n.textContent='No Dutch voice detected on this device. Audio playback may not be available.';document.querySelector('.app').insertBefore(n,document.querySelector('.app').firstChild);}
  document.querySelectorAll('.nav-item').forEach(function(b){b.onclick=function(){navigate(b.dataset.screen);};});
  document.querySelectorAll('.nav-bottom').forEach(function(b){b.onclick=function(){navigate(b.dataset.screen);};});
  $('btn-menu').onclick=function(){var expanded=this.getAttribute('aria-expanded')==='true';this.setAttribute('aria-expanded',!expanded);};
  ['btn-today-settings','btn-course-settings','btn-explore-settings','btn-games-settings','btn-conv-settings','btn-vocab-settings'].forEach(function(id){var b=$(id);if(b)b.onclick=function(){navigate('settings');};});
  $('les-exit')&&($('les-exit').onclick=function(){navigate('today');});
  $('ses-exit')&&($('ses-exit').onclick=function(){navigate('today');});
  $('cs-exit')&&($('cs-exit').onclick=function(){navigate('conversations');});
  $('es-exit')&&($('es-exit').onclick=function(){navigate('exams');});
  var ta=$('les-answer');if(ta){ta.addEventListener('input',saveDraft);}
  $('rq-back').onclick=function(){navigate('today');};
  if(!g('onboarding',{done:false}).done){renderOnboarding();}else{navigate('today');}
});
