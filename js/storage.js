export const PREFIX='spreek_';
export const DAY=86400000;
export const KB_VERSION=1;
export function norm(s){return String(s===''||s==null?'':s).toLowerCase().replace(/[.,?!;:'"\(\)]+/g,' ').replace(/\s+/g,' ').trim();}
export function matchAnswer(input,accepted){
  const n=norm(input); if(n==='') return {ok:false};
  for(const acc of accepted){ const na=norm(acc); if(na==='') continue; if(n===na) return {ok:true,matched:acc}; }
  return {ok:false};
}
export function esc(t){var d=document.createElement('div');d.textContent=t;return d.innerHTML;}
export function $(id){return document.getElementById(id);}
export function hide(id){var s=$(id);if(s){s.classList.add('hide');}}
export function show(id){var s=$(id);if(s){s.classList.remove('hide');}}
export function setReducedMotion(on){document.body.classList.toggle('reduce-motion',!!on);}
export function g(key,def){try{var v=localStorage.getItem(PREFIX+key);return v?JSON.parse(v):def;}catch(e){return def;}}
export function s(key,v){try{localStorage.setItem(PREFIX+key,JSON.stringify(v));return true;}catch(e){showSaveError('Save failed — data could not be stored. Please try again.');return false;}}
export function showSaveError(msg){var b=$('global-save-error');if(b){b.classList.remove('hide'); $('global-save-error').textContent=''; var d=document.createElement('div');d.textContent=msg;b.appendChild(d); var r=document.createElement('button');r.className='btn btn-small';r.textContent='Retry';r.onclick=function(){b.classList.add('hide');};b.appendChild(r);} }
export function settings(){return g('settings',{reducedMotion:false,transcriptDefault:true,duration:15});}
