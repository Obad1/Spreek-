export var speechSupported=typeof speechSynthesis!=='undefined';
export var voicesReady=false;
export var dutchVoiceAvailable=false;
export function loadVoices(){ try{ var v=speechSynthesis.getVoices(); voicesReady=v.length>0; dutchVoiceAvailable=v.some(function(v){return v.lang.startsWith('nl') || /dutch/i.test(v.name);}); }catch(e){ voicesReady=false; dutchVoiceAvailable=false; } }
if(speechSupported){ speechSynthesis.addEventListener('voiceschanged',loadVoices); loadVoices(); }
export function dutchVoice(){ try{ var vs=speechSynthesis.getVoices(); return vs.find(function(v){return v.lang.startsWith('nl');}) || vs.find(function(v){return /dutch/i.test(v.name);}) || null; }catch(e){ return null; } }
export function speak(text,onEnd){
  if(!speechSupported){ if(onEnd) onEnd(); return {ok:false,reason:'no-synthesis'}; }
  speechSynthesis.cancel();
  var u=new SpeechSynthesisUtterance(String(text));
  u.lang='nl-NL';
  var v=dutchVoice();
  if(!v){ return {ok:false,reason:'no-dutch-voice'}; }
  u.voice=v;
  var done=false;
  u.onend=function(){ if(!done){done=true; if(onEnd) onEnd();} };
  u.onerror=function(){ if(!done){done=true; if(onEnd) onEnd();} };
  speechSynthesis.speak(u);
  return {ok:true,utterance:u};
}
export function stopSpeech(){ if(speechSupported) speechSynthesis.cancel(); }
