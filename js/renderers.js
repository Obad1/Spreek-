import { $, hide, show, esc, matchAnswer, g, s, norm } from './storage.js';
import { speak } from './speech.js';
import { recordAttempt } from './progress.js';
import { GAMES } from './games.js';
import { state, navigate } from './router.js';

export function newSession(gameId,versionId){
  var game=gameOf(gameId),ver=versionOf(gameId,versionId);
  return {gameId:gameId,versionId:versionId,started:Date.now(),round:0,items:shuffle([].concat(ver.items)),answers:[],finished:false,score:{independent:0,assisted:0,miss:0,recalled:0},board:null,submitted:false};
}
export function gameOf(id){for(var i=0;i<GAMES.length;i++){if(GAMES[i].id===id)return GAMES[i];}return null;}
export function versionOf(gameId,vid){var g=gameOf(gameId);if(!g)return null;for(var i=0;i<g.versions.length;i++){if(g.versions[i].id===vid)return g.versions[i];}return null;}
export function shuffle(arr){var a=[].concat(arr);for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var tmp=a[i];a[i]=a[j];a[j]=tmp;}return a;}
export function saveSession(){if(state.session)s('session',state.session);}
export function submitGuard(){if(state.session&&state.session.submitted)return true;if(state.session)state.session.submitted=true;return false;}
export function recordGameAttempt(item,outcome,score,hint,reading){recordAttempt(item.skill,state.lessonId,state.gameId,'game',outcome,score,item.signal,hint,reading);}
export function finishGame(ses){
  ses.finished=true;saveSession();
  var total=ses.items.length,score=total?Math.round(((ses.score.independent*2+ses.score.assisted)/(total*2))*100):0;
  s('last_result',{game:state.gameId,version:state.versionId,score:score,independent:ses.score.independent,assisted:ses.score.assisted,miss:ses.score.miss,recalled:ses.score.recalled,total:total,nextReview:Date.now()+86400000});
  navigate('results');
}
export function renderSessionBoard(ses,game,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(game.id==='claim-square'){renderClaimSquare(ses,ver);return;}
  if(game.id==='route-climb'){renderRouteClimb(ses,ver);return;}
  if(game.id==='clue-grid'){renderClueGrid(ses,ver);return;}
  if(game.id==='find-use'){renderFindUse(ses,ver);return;}
  if(game.id==='service-desk'){renderServiceDesk(ses,ver);return;}
  if(game.id==='sentence-builder'){renderSentenceBuilder(ses,ver);return;}
  if(game.id==='platform-detective'){renderPlatformDetective(ses,ver);return;}
  if(game.id==='market-basket'){renderMarketBasket(ses,ver);return;}
  if(game.id==='message-repair'){renderMessageRepair(ses,ver);return;}
  if(game.id==='map-quest'){renderMapQuest(ses,ver);return;}
  if(game.id==='phrase-pairs'){renderPhrasePairs(ses,ver);return;}
  if(game.id==='calendar-clash'){renderCalendarClash(ses,ver);return;}
  if(game.id==='story-sequence'){renderStorySequence(ses,ver);return;}
  task.textContent='Game '+esc(game.name)+' not yet implemented.';
}
export function renderGameSession(){
  var game=gameOf(state.gameId),ver=versionOf(state.gameId,state.versionId);
  if(!game||!ver){navigate('games');return;}
  $('ses-title').textContent=game.name+' — '+ver.title;
  var board=$('ses-board'),task=$('ses-task'),prompt=$('ses-prompt'),fb=$('ses-feedback'),nextBtn=$('ses-next');
  board.innerHTML='';task.innerHTML='';prompt.innerHTML='';fb.innerHTML='';nextBtn.style.display='none';
  var ses=state.session;
  if(!(ses&&ses.gameId===state.gameId&&ses.versionId===state.versionId&&!ses.finished)){
    var stored=g('session');
    if(stored&&stored.gameId===state.gameId&&stored.versionId===state.versionId&&!stored.finished)ses=stored;
    else ses=newSession(state.gameId,state.versionId);
    state.session=ses;saveSession();
  }
  if(ses.round>=ses.items.length){finishGame(ses);return;}
  renderSessionBoard(ses,game,ver);
  nextBtn.onclick=function(){ses.round++;ses.submitted=false;saveSession();renderGameSession();};
}
function renderClaimSquare(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(!ses.board){ses.board=[null,null,null,null,null,null,null,null,null];ses.turn='X';ses.mode='solo';ses.scoreX=0;ses.scoreO=0;ses.selectedSquare=null;ses.pendingAnswer=false;}
  var sel=document.createElement('select');sel.id='cs-mode';
  ['solo','2-player'].forEach(function(m){var o=document.createElement('option');o.value=m;o.textContent=m==='solo'?'Solo':'Two-player';if(m===ses.mode)o.selected=true;sel.appendChild(o);});
  sel.onchange=function(){ses.mode=sel.value;saveSession();};
  var ml=document.createElement('label');ml.textContent='Mode: ';ml.appendChild(sel);board.appendChild(ml);
  var grid=document.createElement('div');grid.className='board';var cells=[];
  for(var i=0;i<9;i++){var c=document.createElement('button');c.type='button';c.className='cell';c.textContent='';c.dataset.i=i;grid.appendChild(c);cells.push(c);}
  board.appendChild(grid);
  var st=document.createElement('p');st.textContent='X='+ses.scoreX+' O='+ses.scoreO+' — Turn: '+ses.turn;task.appendChild(st);
  function draw(){cells.forEach(function(c,i){var sq=ses.board[i];c.textContent=sq||'';c.className='cell'+(sq==='X'?' claimed-x':sq==='O'?' claimed-o':sq===ses.selectedSquare?' selected':'');c.disabled=!!sq;c.tabIndex=!!sq?-1:0;});}
  draw();
  cells.forEach(function(c,i){c.onclick=function(){
    if(ses.finished||ses.board[i]||ses.pendingAnswer)return;
    ses.selectedSquare=i;
    var item=ses.items[ses.round];
    var p=$('ses-task');p.innerHTML='<p>Claim square '+(i+1)+'. '+esc(item.p)+'</p>';
    draw();
    promptUI(p,item,function(ans){handleClaim(ans,i);},null,null);
    if(item.audio)speak(item.audio);
  };});
  function handleClaim(ans,i){
    if(ses.finished||ses.pendingAnswer)return;
    ses.pendingAnswer=true;
    var item=ses.items[ses.round];var m=matchAnswer(ans,item.a);
    if(m.ok){
      ses.board[i]=ses.turn;var w=checkLine(ses.board,ses.turn);
      if(w){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Correct — independent</span><p>'+esc(item.r)+'</p><p>Three in a row! '+ses.turn+' wins.</p></div>';ses.finished=true;recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;if(ses.turn==='X')ses.scoreX++;else ses.scoreO++;saveSession();finishGame(ses);return;}
      if(ses.board.every(function(x){return x!==null;})){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Draw</span><p>Full board, no line.</p></div>';ses.finished=true;saveSession();finishGame(ses);return;}
      recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;
      ses.pendingAnswer=false;ses.selectedSquare=null;
      if(ses.mode==='2-player')ses.turn=ses.turn==='X'?'O':'X';
      draw();st.textContent='X='+ses.scoreX+' O='+ses.scoreO+' — Turn: '+ses.turn;ses.round++;ses.submitted=false;saveSession();renderGameSession();
    } else {
      $('ses-feedback').innerHTML='<div class="feedback hint"><span class="tag">Not yet</span><p>'+esc(item.hint)+'</p></div>';
      recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;
      ses.pendingAnswer=false;ses.selectedSquare=null;
      if(ses.mode==='2-player')ses.turn=ses.turn==='X'?'O':'X';
      draw();st.textContent='X='+ses.scoreX+' O='+ses.scoreO+' — Turn: '+ses.turn;ses.round++;ses.submitted=false;saveSession();renderGameSession();
    }
  }
  if(ses.round<ses.items.length){task.insertAdjacentHTML('afterbegin','<p>Round '+(ses.round+1)+' of '+ses.items.length+' — select a square, then answer.</p>');}
}
function checkLine(b,p){var L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];return L.some(function(l){return l.every(function(i){return b[i]===p;});});}
function renderRouteClimb(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(!ses.pos){ses.pos=1;ses.turns=12;ses.transitions={4:12,9:17};ses.snakes={14:6,18:11};ses.junctions=[4,9,14,18];}
  var info=document.createElement('div');info.innerHTML='<p><strong>Position:</strong> <span id="rc-pos">'+ses.pos+'</span> of 20 &middot; <strong>Turns left:</strong> <span id="rc-turns">'+ses.turns+'</span></p><p class="hint">Roll, land on a junction, answer. Ladder up on correct; miss stays. Snake: correct stays, miss slides down.</p>';
  board.appendChild(info);
  var grid=document.createElement('div');grid.className='board';for(var i=1;i<=20;i++){var cell=document.createElement('button');cell.type='button';cell.className='rc-cell'+(i===ses.pos?' current':'');cell.textContent=i;cell.tabIndex=0;grid.appendChild(cell);}board.appendChild(grid);
  var roll=document.createElement('button');roll.className='btn primary';roll.textContent='Roll the die';board.appendChild(roll);
  var die=document.createElement('div');die.className='hint';die.textContent='';board.appendChild(die);
  var cont=document.createElement('div');cont.id='rc-cont';board.appendChild(cont);
  if(ses.round<ses.items.length){task.innerHTML='<p>Round '+(ses.round+1)+' — answer at the junction.</p>';}
  var answering=false;
  roll.onclick=function(){
    if(ses.finished||ses.turns<=0||answering||submitGuard())return;
    var d=Math.floor(Math.random()*6)+1;die.textContent='Rolled '+d+'.';
    var np=Math.min(20,ses.pos+d);ses.pos=np;ses.turns--;
    document.getElementById('rc-pos').textContent=np;document.getElementById('rc-turns').textContent=ses.turns;
    var cells=board.querySelectorAll('.rc-cell');cells.forEach(function(cell){cell.className='rc-cell'+(parseInt(cell.textContent)===ses.pos?' current':'');});
    cont.innerHTML='';
    if(ses.junctions.indexOf(np)>=0&&ses.round<ses.items.length){answering=true;roll.disabled=true;var item=ses.items[ses.round];var p=document.createElement('div');p.className='item-card';p.innerHTML='<p>Junction at '+np+'. '+esc(item.p)+'</p>';cont.appendChild(p);promptUI(p,item,function(ans){resolveRC(ans,item,np);},null,item.audio?null:null);if(item.audio)speak(item.audio);} else {advanceSessionRC();}
  };
  function resolveRC(ans,item,pos){
    if(submitGuard())return;
    var m=matchAnswer(ans,item.a);var up=ses.transitions[pos],down=ses.snakes[pos];
    if(m.ok){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Correct — independent</span><p>'+esc(item.r)+'</p></div>';if(up){ses.pos=up;document.getElementById('rc-pos').textContent=up;}recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;}
    else {$('ses-feedback').innerHTML='<div class="feedback hint"><span class="tag">Not yet</span><p>'+esc(item.hint)+'</p></div>';if(down){ses.pos=down;document.getElementById('rc-pos').textContent=down;}recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;}
    answering=false;roll.disabled=false;ses.round++;ses.submitted=false;saveSession();
    if(ses.pos>=20){$('ses-feedback').insertAdjacentHTML('beforeend','<div class="feedback ok"><p>You reached the finish!</p></div>');ses.finished=true;finishGame(ses);return;}
    if(ses.turns<=0){finishGame(ses);return;}
    setTimeout(advanceSessionRC,1000);
  }
  function advanceSessionRC(){if(ses.round>=ses.items.length){finishGame(ses);return;}renderGameSession();}
}
function renderClueGrid(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  var items=ver.items;
  var maxX=0,maxY=0;items.forEach(function(it){maxX=Math.max(maxX,it.x===undefined?0:it.x+(it.dir==='h'?it.len:0));maxY=Math.max(maxY,it.y===undefined?0:it.y+(it.dir==='v'?it.len:0));});
  var cols=Math.max(maxX,1),rows=Math.max(maxY,1);
  var grid=document.createElement('table');grid.className='clue-grid';grid.style.borderCollapse='collapse';grid.style.margin='8px auto';
  var cellMap={};
  for(var r=0;r<rows;r++){var tr=document.createElement('tr');for(var c=0;c<cols;c++){var td=document.createElement('td');td.style.border='2px solid var(--color-border-dark)';td.style.width='42px';td.style.height='42px';td.style.textAlign='center';td.style.position='relative';td.dataset.r=r;td.dataset.c=c;tr.appendChild(td);}grid.appendChild(tr);}
  board.appendChild(grid);
  items.forEach(function(it,ix){
    for(var k=0;k<it.len;k++){var r=it.y===undefined?0:it.y+(it.dir==='v'?k:0);var c=it.x===undefined?0:it.x+(it.dir==='h'?k:0);var td=grid.rows[r].cells[c];td.textContent='';var n=document.createElement('span');n.textContent=(it.num===undefined?ix+1:it.num);n.style.fontSize='0.6rem';n.style.position='absolute';n.style.top='1px';n.style.left='1px';n.style.color='var(--color-indigo-deep)';td.appendChild(n);var inp=document.createElement('input');inp.type='text';inp.maxLength=1;inp.className='clue-cell';inp.style.width='34px';inp.style.height='34px';inp.style.fontSize='1.2rem';inp.style.textTransform='uppercase';inp.dataset.ix=ix;inp.dataset.pos=k;cellMap[ix+'-'+k]=inp;td.appendChild(inp);}});
  var chk=document.createElement('button');chk.className='btn primary';chk.textContent='Check crossword';chk.style.display='block';chk.style.margin='12px auto 0';board.appendChild(chk);
  if(!ses.gridAnswers)ses.gridAnswers={};
  chk.onclick=function(){
    if(submitGuard())return;
    var allOk=true;
    items.forEach(function(it,ix){
      var wordOk=true;
      for(var k=0;k<it.len;k++){var inp=cellMap[ix+'-'+k];var val=inp.value.toUpperCase();ses.gridAnswers[ix+'-'+k]=val;var expected=it.a[0].toUpperCase();if(val!==expected[k]){wordOk=false;inp.className='clue-cell error';allOk=false;}else{inp.className='clue-cell ok';}}
      if(!wordOk){recordGameAttempt(it,'miss',0,true,false);ses.score.miss++;}
    });
    if(allOk){items.forEach(function(it){recordGameAttempt(it,'independent',2,false,false);ses.score.independent++;});$('ses-feedback').insertAdjacentHTML('afterbegin','<div class="feedback ok"><p>Crossword completed.</p></div>');ses.finished=true;setTimeout(function(){finishGame(ses);},800);}
  };
}
function renderFindUse(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  var items=ver.items;
  if(!ses.foundGrid){
    var allWords=items.map(function(it){return it.a[0].toUpperCase();});
    var size=Math.max(10,Math.max.apply(null,allWords.map(function(w){return w.length;}))+4);
    var letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    var grid=[];for(var i=0;i<size*size;i++)grid.push(letters[Math.floor(Math.random()*letters.length)]);
    var placements=[];allWords.forEach(function(w){var placed=false;for(var attempt=0;attempt<50&&!placed;attempt++){var dir=Math.random()<0.5?'h':'v';var r=Math.floor(Math.random()*size);var c=Math.floor(Math.random()*size);var endR=dir==='h'?r:r+w.length-1;var endC=dir==='h'?c+w.length-1:c;if(endR>=size||endC>=size)continue;var ok=true;for(var k=0;k<w.length;k++){var rr=dir==='h'?r:r+k;var cc=dir==='h'?c+k:c;if(grid[rr*size+cc]!==letters[Math.floor(Math.random()*letters.length)]&&grid[rr*size+cc]!==w[k]){ok=false;break;}}if(ok){for(var k=0;k<w.length;k++){var rr=dir==='h'?r:r+k;var cc=dir==='h'?c+k:c;grid[rr*size+cc]=w[k];}placements.push({word:w,r:r,c:c,dir:dir});placed=true;}}});
    ses.foundGrid={grid:grid,size:size,words:placements,found:{},recalled:{}};saveSession();
  }
  var fg=ses.foundGrid,size=fg.size,grid=fg.grid;
  task.innerHTML='<p>Find the hidden Dutch words in the grid.</p><div class="hint">Select first and last letter of each word.</div>';
  var wordsLeft=fg.words.filter(function(w){return !fg.found[w.word];});
  if(wordsLeft.length===0){
    task.innerHTML='<p>Grid hidden. Recall the words you found.</p>';
    board.innerHTML='';
    var idx=0;function askNext(){if(idx>=fg.words.length){finishFindUse();return;}var w=fg.words[idx];promptUI(board,w,{p:'What was the word: '+w.word+'?',a:w.a,h:w.hint,m:w.m,r:w.r,skill:w.skill,signal:'recalled'},function(answ){var m2=matchAnswer(answ,w.a);if(m2.ok){fg.recalled[w.word]=true;recordGameAttempt(w,'recalled',2,false,false);ses.score.recalled++;}else{recordGameAttempt(w,'miss',0,true,false);ses.score.miss++;}idx++;askNext();});}askNext();return;}
  var table=document.createElement('table');table.className='ws';for(var r=0;r<size;r++){var tr=document.createElement('tr');for(var c=0;c<size;c++){var td=document.createElement('td');td.className='ws-cell';td.textContent=grid[r*size+c];td.tabIndex=0;tr.appendChild(td);}table.appendChild(tr);}
  board.appendChild(table);
  var sel=[];table.querySelectorAll('.ws-cell').forEach(function(td){td.onclick=function(){
    if(ses.finished)return;
    if(sel.length===2){sel=[];table.querySelectorAll('.ws-cell').forEach(function(x){x.classList.remove('selected');});}
    sel.push(td);td.classList.add('selected');
    if(sel.length===2){checkPath();}
  };});
  function checkPath(){
    var a=sel[0],b=sel[1];var rows=[].slice.call(table.rows);var ri=rows.indexOf(a.parentElement),ci=[].slice.call(a.parentElement.children).indexOf(a);var rj=rows.indexOf(b.parentElement),cj=[].slice.call(b.parentElement.children).indexOf(b);var word='';
    if(ri===rj){var c1=Math.min(ci,cj),c2=Math.max(ci,cj);for(var c=c1;c<=c2;c++)word+=grid[ri*size+c];}
    else if(ci===cj){var r1=Math.min(ri,rj),r2=Math.max(ri,rj);for(var r=r1;r<=r2;r++)word+=grid[r*size+ci];}
    var foundItem=fg.words.find(function(w){return word===w.word||word===w.word.split('').reverse().join('');});
    if(foundItem&&!fg.found[foundItem.word]){
      sel.forEach(function(x){x.classList.remove('selected');x.classList.add('found');});fg.found[foundItem.word]=true;recordGameAttempt(foundItem,'independent',2,false,false);ses.score.independent++;saveSession();$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Found — recognition</span><p>'+esc(foundItem.word)+'.</p></div>';
      if(Object.keys(fg.found).length===fg.words.length){setTimeout(function(){renderFindUse(ses,ver);},900);}
    } else {$('ses-feedback').innerHTML='<div class="feedback hint"><p>Invalid path — try again.</p></div>';sel=[];table.querySelectorAll('.ws-cell').forEach(function(x){x.classList.remove('selected');});}
  }
}
function finishFindUse(){var fg=ses.foundGrid;var allRecalled=Object.keys(fg.recalled).length===fg.words.length;if(allRecalled){ses.finished=true;finishGame(ses);}else{renderFindUse(ses,ver);}}
function renderServiceDesk(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  var items=ver.items;
  if(!ses.sdState){ses.sdState={collected:{},currentItem:0,phase:'greeting'};}
  var st=ses.sdState;
  task.innerHTML='<p><strong>Scenario:</strong> '+esc(ver.title)+'</p>';
  if(st.currentItem>=items.length){finishGame(ses);return;}
  var item=items[st.currentItem];
  board.innerHTML='<div class="item-card"><strong>Staff:</strong> <span id="sd-speaker">'+esc(item.p)+'</span></div>';
  var hintDiv=document.createElement('div');hintDiv.id='sd-hint';hintDiv.className='hint';board.appendChild(hintDiv);
  promptUI(board,item,{p:item.p,a:item.a,h:item.hint,m:item.m,r:item.r,skill:item.skill,signal:'usedInContext'},function(ans){
    if(submitGuard())return;
    var m=matchAnswer(ans,item.a);
    var n=norm(ans);
    var matchedKeys=(item.a||[]).filter(function(a){return n.indexOf(norm(a))>=0;});
    if(m.ok){
      st.collected[item.skill||item.p]=true;
      $('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Accepted</span><p>'+esc(item.r||'Good.')+'</p></div>';
      st.currentItem++;st.phase='next';saveSession();setTimeout(function(){renderGameSession();},900);
    } else if(matchedKeys.length>0){
      hintDiv.textContent='Partial — '+esc(item.hint||'Please give the full answer.');
      recordGameAttempt(item,'assisted',1,true,false);ses.score.assisted++;
    } else {
      hintDiv.textContent='I did not understand. '+esc(item.hint||'Please try again.');
      recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;
    }
  },null,item.audio?null:null);
  if(item.audio)speak(item.audio);
}
function renderSentenceBuilder(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(ses.round>=ver.items.length){finishGame(ses);return;}
  var item=ver.items[ses.round];
  task.innerHTML='<p>Build the sentence: '+esc(item.p)+'</p>';
  var area=document.createElement('div');area.style.display='flex';area.style.gap='16px';area.style.margin='12px 0';
  var avail=document.createElement('div');avail.style.flex='1';avail.style.border='1px solid var(--color-border)';avail.style.borderRadius='var(--radius)';avail.style.padding='8px';avail.style.minHeight='80px';
  var availTitle=document.createElement('div');availTitle.textContent='Available tiles';availTitle.style.fontWeight='700';availTitle.style.marginBottom='6px';avail.appendChild(availTitle);
  var built=document.createElement('div');built.style.flex='1';built.style.border='1px solid var(--color-indigo-deep)';built.style.borderRadius='var(--radius)';built.style.padding='8px';built.style.minHeight='80px';
  var builtTitle=document.createElement('div');builtTitle.textContent='Your sentence';builtTitle.style.fontWeight='700';builtTitle.style.marginBottom='6px';built.appendChild(builtTitle);
  area.appendChild(avail);area.appendChild(built);board.appendChild(area);
  var order=[];
  var chips=shuffle([].concat(item.chips));
  chips.forEach(function(chip){
    var b=document.createElement('button');b.className='chip';b.type='button';b.textContent=chip;b.tabIndex=0;b.dataset.chip=chip;
    b.onclick=function(){if(order.indexOf(chip)>=0)return;order.push(chip);renderAreas();};
    avail.appendChild(b);
  });
  function renderAreas(){avail.querySelectorAll('.chip').forEach(function(el){el.remove();});built.querySelectorAll('.chip').forEach(function(el){el.remove();});item.chips.forEach(function(chip){var idx=order.indexOf(chip);var b=document.createElement('button');b.className='chip'+(idx>=0?' used':'');b.type='button';b.textContent=chip;b.tabIndex=0;if(idx>=0){b.onclick=function(){order=order.filter(function(x){return x!==chip;});renderAreas();};built.appendChild(b);}else{b.onclick=function(){if(order.indexOf(chip)>=0)return;order.push(chip);renderAreas();};avail.appendChild(b);}});}
  renderAreas();
  var ctrl=document.createElement('div');ctrl.style.marginTop='10px';
  var undo=document.createElement('button');undo.className='btn ghost';undo.textContent='Undo';undo.onclick=function(){order.pop();renderAreas();};
  var clear=document.createElement('button');clear.className='btn ghost';clear.textContent='Clear';clear.onclick=function(){order=[];renderAreas();};
  var sub=document.createElement('button');sub.className='btn primary';sub.textContent='Check order';ctrl.appendChild(undo);ctrl.appendChild(clear);ctrl.appendChild(sub);board.appendChild(ctrl);
  sub.onclick=function(){
    if(submitGuard())return;
    var seq=order.join(' ');var ok=item.a.some(function(a){return norm(a)===seq;});
    if(ok){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Valid order</span><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;}
    else {$('ses-feedback').innerHTML='<div class="feedback model"><p>Try a different order.</p><p>'+esc(item.m)+'</p></div>';recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;}
    ses.round++;ses.submitted=false;saveSession();setTimeout(function(){renderGameSession();},1000);
  };
}
function renderPlatformDetective(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(ses.round>=ver.items.length){finishGame(ses);return;}
  var item=ver.items[ses.round];
  task.innerHTML='<p>Listen to the announcement, then select the affected platform/departure.</p>';
  board.innerHTML='<div class="item-card"><strong>Departure board:</strong> '+esc(item.p)+'</div>';
  var correct=item.a.filter(function(o){return /^\d+$/.test(o)||/spoor/i.test(o);});
  var incorrect=['spoor twee','spoor drie','spoor vier','spoor zes','spoor zeven','spoor acht','spoor negen','spoor tien'];
  var opts=shuffle(correct.concat(incorrect)).slice(0,4);
  opts.forEach(function(o){
    var b=document.createElement('button');b.className='btn';b.textContent='Track '+o;b.style.margin='4px 4px 4px 0';b.onclick=function(){
      if(submitGuard())return;
      var m=matchAnswer(o,item.a);
      if(m.ok){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Correct</span><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;}
      else {$('ses-feedback').innerHTML='<div class="feedback model"><span class="tag">Not that one.</span><p>'+esc(item.m)+'</p><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;}
      ses.round++;ses.submitted=false;saveSession();setTimeout(function(){renderGameSession();},900);
    };board.appendChild(b);
  });
}
function renderMarketBasket(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(ses.round>=ver.items.length){finishGame(ses);return;}
  var item=ver.items[ses.round];
  task.innerHTML='<p>Order: '+esc(item.p)+'</p>';
  var basket=document.createElement('div');basket.className='basket';board.appendChild(basket);
  var lines=[];
  item.items.forEach(function(prod){
    var div=document.createElement('div');div.className='basket-line';
    var thumb=document.createElement('span');thumb.textContent='●';thumb.style.marginRight='8px';thumb.style.color='var(--color-orange)';div.appendChild(thumb);
    var l=document.createElement('label');l.textContent=prod.dutch+' ('+prod.meaning+') '+prod.price+'€';l.style.flex='1';div.appendChild(l);
    var minus=document.createElement('button');minus.textContent='-';minus.type='button';minus.className='btn';minus.style.width='36px';div.appendChild(minus);
    var qty=document.createElement('input');qty.type='number';qty.className='qty';qty.value='0';qty.min='0';div.appendChild(qty);
    var plus=document.createElement('button');plus.textContent='+';plus.type='button';plus.className='btn';plus.style.width='36px';div.appendChild(plus);
    basket.appendChild(div);minus.onclick=function(){qty.value=Math.max(0,(parseInt(qty.value)||0)-1);};plus.onclick=function(){qty.value=(parseInt(qty.value)||0)+1;};lines.push({prod:prod,qty:qty});
  });
  var sub=document.createElement('button');sub.className='btn primary';sub.textContent='Check basket';sub.style.display='block';sub.style.margin='10px auto 0';basket.appendChild(sub);
  sub.onclick=function(){
    if(submitGuard())return;
    var ok=true,msg='';
    item.items.forEach(function(prod,ix){
      var q=parseInt(lines[ix].qty.value)||0;if(q!==prod.qty){ok=false;msg+=' '+prod.dutch+': asked '+prod.qty+', you put '+q+'.';}
    });
    var totalQty=0;item.items.forEach(function(p,ix){totalQty+=parseInt(lines[ix].qty.value)||0;});
    var needed=item.items.reduce(function(s,p){return s+p.qty;},0);
    if(ok&&totalQty===needed){
      $('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Correct</span><p>Basket matches the order.</p></div>';recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;}
    else {$('ses-feedback').innerHTML='<div class="feedback model"><span class="tag">Not quite</span><p>Specific feedback:'+msg+'</p><p>'+esc(item.m)+'</p><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;}
    ses.round++;ses.submitted=false;saveSession();setTimeout(function(){renderGameSession();},1000);
  };
}
function renderMessageRepair(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(ses.round>=ver.items.length){finishGame(ses);return;}
  var item=ver.items[ses.round];
  task.innerHTML='<p>Edit the flawed message:</p>';
  var textarea=document.createElement('textarea');textarea.id='mr-edit';textarea.rows=3;textarea.placeholder='Type the corrected message';board.appendChild(textarea);
  var sub=document.createElement('button');sub.className='btn primary';sub.textContent='Submit correction';board.appendChild(sub);
  var tried=false;
  sub.onclick=function(){
    if(submitGuard())return;
    var val=textarea.value;var m=matchAnswer(val,item.a);
    if(m.ok){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">'+(tried?'Assisted':'Accepted')+'</span><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,tried?'assisted':'independent',tried?1:2,tried,false);tried?ses.score.assisted++:ses.score.independent++;ses.round++;ses.submitted=false;saveSession();setTimeout(function(){renderGameSession();},1000);}
    else {if(!tried){tried=true;textarea.value='';$('ses-feedback').innerHTML='<div class="feedback hint"><span class="tag">Try again</span><p>'+esc(item.hint)+'</p></div>';recordGameAttempt(item,'assisted',1,true,false);ses.score.assisted++;}
      else {$('ses-feedback').innerHTML='<div class="feedback model"><p>'+esc(item.m)+'</p><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;ses.round++;ses.submitted=false;saveSession();setTimeout(function(){renderGameSession();},1000);}}
  };
}
function renderMapQuest(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(ses.round>=ver.items.length){finishGame(ses);return;}
  var item=ver.items[ses.taskRound===undefined?ses.round:ses.taskRound];
  task.innerHTML='<p>'+esc(item.p)+'</p>';
  var map=document.createElement('div');map.className='map';
  var size=item.size||4;
  for(var r=0;r<size;r++){for(var c=0;c<size;c++){var cell=document.createElement('button');cell.type='button';cell.className='map-cell';cell.textContent='';cell.tabIndex=0;cell.dataset.r=r;cell.dataset.c=c;map.appendChild(cell);}}
  board.appendChild(map);
  if(!ses.mapPos){ses.mapPos={r:0,c:0};ses.mapRoute=[];ses.mapLandmarksHit=[];}
  var pos=ses.mapPos;
  var cells=map.querySelectorAll('.map-cell');
  function drawMap(){cells.forEach(function(cell){cell.classList.remove('current');cell.textContent='';});var cur=cells[pos.r*size+pos.c];cur.classList.add('current');cur.textContent='?';if(item.landmarks){item.landmarks.forEach(function(l){if(l.r===pos.r&&l.c===pos.c&&ses.mapLandmarksHit.indexOf(l.name)<0){ses.mapLandmarksHit.push(l.name);}});}}
  drawMap();
  var dirs=[{label:'Ga rechtdoor (up)',dr:-1,dc:0},{label:'Sla rechtsaf (right)',dr:0,dc:1},{label:'Ga door (down)',dr:1,dc:0},{label:'Sla linksaf (left)',dr:0,dc:-1}];
  dirs.forEach(function(d){
    var b=document.createElement('button');b.type='button';b.className='btn dir-btn';b.textContent=d.label;b.onclick=function(){
      if(submitGuard())return;
      var nr=Math.max(0,Math.min(size-1,pos.r+d.dr)),nc=Math.max(0,Math.min(size-1,pos.c+d.dc));
      pos={r:nr,c:nc};ses.mapRoute.push({r:nr,c:nc});drawMap();$('ses-feedback').innerHTML='<div class="feedback ok"><p>Moved to ('+nr+','+nc+').</p></div>';
    };
    board.appendChild(b);
  });
  var done=document.createElement('button');done.className='btn primary';done.textContent='Route complete';done.style.display='block';done.style.margin='10px auto 0';board.appendChild(done);
  done.onclick=function(){
    if(submitGuard())return;
    var dest=item.dest||{r:size-1,c:size-1};var ok=pos.r===dest.r&&pos.c===dest.c;
    var missed=[];if(item.landmarks){item.landmarks.forEach(function(l){if(ses.mapLandmarksHit.indexOf(l.name)<0)missed.push(l.name);});}
    if(ok&&missed.length===0){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Correct</span><p>Destination reached. Landmarks: '+ses.mapLandmarksHit.join(', ')+'.</p></div>';recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;}
    else {$('ses-feedback').innerHTML='<div class="feedback model"><span class="tag">Not correct</span><p>Reached: ('+pos.r+','+pos.c+'), needed: ('+dest.r+','+dest.c+'). Missed: '+missed.join(', ')+'.</p><p>'+esc(item.m)+'</p></div>';recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;}
    ses.round++;ses.submitted=false;saveSession();setTimeout(function(){renderGameSession();},900);
  };
}
function renderPhrasePairs(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  task.innerHTML='<p>Select one card on each side.</p>';
  var items=ver.items,left=[],right=[];
  if(ses.ppLeft===undefined){ses.ppLeft=[];ses.ppRight=[];ses.ppMatched=[];ses.ppShuffleLeft=shuffle([].concat(items));ses.ppShuffleRight=shuffle([].concat(items));}
  ses.ppShuffleLeft.forEach(function(it){left.push({id:'l'+it.a[0],text:it.p,side:'left',item:it});});
  ses.ppShuffleRight.forEach(function(it){right.push({id:'r'+it.a[0],text:it.a[0],side:'right',item:it});});
  var side=function(arr){var d=document.createElement('div');d.style.display='flex';d.style.flexWrap='wrap';d.style.gap='6px';arr.forEach(function(card){if(ses.ppMatched.indexOf(card.id)>=0)return;var b=document.createElement('button');b.className='chip';b.type='button';b.textContent=card.text;b.onclick=function(){select(card);};d.appendChild(b);});return d;};
  var ldiv=side(left),rdiv=side(right);board.appendChild(ldiv);board.appendChild(rdiv);
  var selL=null,selR=null;
  function select(card){
    if(card.side==='left'){selL=card;}else{selR=card;}
    if(selL&&selR){checkMatch();}
  }
  function checkMatch(){
    if(submitGuard())return;
    var it=items.find(function(i){return i.p===selL.text&&i.a.indexOf(selR.text)>=0;});
    if(it){ses.ppMatched.push(selL.id);ses.ppMatched.push(selR.id);$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Match — recognition</span><p>'+esc(it.r)+'</p></div>';recordGameAttempt(it,'independent',2,false,false);ses.score.independent++;}
    else {$('ses-feedback').innerHTML='<div class="feedback hint"><span class="tag">Miss</span><p>Selection cleared after feedback.</p></div>';recordGameAttempt(it||{skill:''},'miss',0,true,false);ses.score.miss++;}
    selL=null;selR=null;saveSession();setTimeout(renderPhrasePairs,900);
  }
  if(ses.ppMatched.length>=items.length*2){setTimeout(function(){task.innerHTML='<p>All matched. Now recall independently.</p>';board.innerHTML='';var idx=0;function askNext(){if(idx>=items.length){ses.finished=true;finishGame(ses);return;}var w=items[idx];promptUI(board,w,{p:'What was the Dutch for: '+esc(w.a[0])+'?',a:w.a,h:w.hint,m:w.m,r:w.r,skill:w.skill,signal:'retained'},function(answ){var m2=matchAnswer(answ,w.a);if(m2.ok){recordGameAttempt(w,'retained',2,false,false);ses.score.retained++;}else{recordGameAttempt(w,'miss',0,true,false);ses.score.miss++;}idx++;askNext();});}askNext();},700);}
}
function renderCalendarClash(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  if(ses.round>=ver.items.length){finishGame(ses);return;}
  var item=ver.items[ses.round];
  task.innerHTML='<p>'+esc(item.p)+'</p>';
  var cal=document.createElement('div');cal.style.display='grid';cal.style.gridTemplateColumns='repeat(7,1fr)';cal.style.gap='4px';cal.style.margin='8px 0';
  var days=['Ma','Di','Wo','Do','Vr','Za','Zo'];days.forEach(function(d){var h=document.createElement('div');h.textContent=d;h.style.textAlign='center';h.style.fontWeight='700';cal.appendChild(h);});
  for(var w=0;w<4;w++){for(var d=0;d<7;d++){var cell=document.createElement('button');cell.type='button';cell.className='cal-cell';cell.textContent=w*7+d+1;cell.tabIndex=0;cell.onclick=function(){board.querySelectorAll('.cal-cell').forEach(function(c){c.classList.remove('selected');});this.classList.add('selected');ses.selectedDay=this.textContent;};cal.appendChild(cell);}}
  board.appendChild(cal);
  var timeInput=document.createElement('input');timeInput.type='time';timeInput.id='cc-time';timeInput.style.display='block';timeInput.style.margin='8px auto';board.appendChild(timeInput);
  var langInput=document.createElement('textarea');langInput.id='cc-lang';langInput.rows=3;langInput.placeholder='Bevestig de afspraak in het Nederlands';langInput.style.display='block';langInput.style.margin='8px auto';board.appendChild(langInput);
  var sub=document.createElement('button');sub.className='btn primary';sub.textContent='Confirm appointment';sub.style.display='block';sub.style.margin='10px auto 0';board.appendChild(sub);
  sub.onclick=function(){
    if(submitGuard())return;
    var day=ses.selectedDay;var time=timeInput.value;var lang=langInput.value;
    var dayOk=item.a.some(function(a){return norm(a).indexOf(day)>=0;});var timeOk=item.a.some(function(a){return norm(a).indexOf(time.replace(':',' uur'))>=0||norm(a).indexOf(time)>=0;});var langOk=matchAnswer(lang,item.a).ok;
    if(dayOk&&timeOk&&langOk){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Correct</span><p>'+esc(item.r)+'</p></div>';recordGameAttempt(item,'independent',2,false,false);ses.score.independent++;}
    else {var msg='';if(!dayOk)msg+='Wrong day. ';if(!timeOk)msg+='Wrong time. ';if(!langOk)msg+='Language not accepted. ';msg+=esc(item.m);$('ses-feedback').innerHTML='<div class="feedback model"><span class="tag">Not correct</span><p>'+msg+'</p></div>';recordGameAttempt(item,'miss',0,true,false);ses.score.miss++;}
    ses.round++;ses.submitted=false;saveSession();setTimeout(function(){renderGameSession();},1000);
  };
}
function renderStorySequence(ses,ver){
  var board=$('ses-board'),task=$('ses-task');board.innerHTML='';task.innerHTML='';
  task.innerHTML='<p>Place events in order using the move buttons.</p>';
  var items=shuffle([].concat(ver.items));
  var order=[0,1,2];if(items.length===2)order=[0,1];
  var list=document.createElement('div');list.style.display='flex';list.style.flexDirection='column';list.style.gap='4px';
  items.forEach(function(it,ix){var row=document.createElement('div');row.style.display='flex';row.style.gap='6px';row.style.alignItems='center';row.innerHTML='<span style="width:24px;text-align:center">'+(ix+1)+'.</span><span style="flex:1">'+esc(it.p)+'</span>';var up=document.createElement('button');up.type='button';up.className='btn';up.textContent='&#9650;';up.style.width='34px';up.onclick=function(){if(ix>0){var tmp=order[ix-1];order[ix-1]=order[ix];order[ix]=tmp;render();}};var dn=document.createElement('button');dn.type='button';dn.className='btn';dn.textContent='&#9660;';dn.style.width='34px';dn.onclick=function(){if(ix<order.length-1){var tmp=order[ix+1];order[ix+1]=order[ix];order[ix]=tmp;render();}};row.appendChild(up);row.appendChild(dn);list.appendChild(row);});
  board.appendChild(list);
  var sub=document.createElement('button');sub.className='btn primary';sub.textContent='Check order';board.appendChild(sub);
  sub.onclick=function(){
    if(submitGuard())return;
    var ok=true;items.forEach(function(it,ix){if(order[ix]!==ix)ok=false;});
    if(ok){$('ses-feedback').innerHTML='<div class="feedback ok"><span class="tag">Correct order</span><p>'+esc(items[0].r)+'</p></div>';recordGameAttempt(items[0],'independent',2,false,false);ses.score.independent++;task.innerHTML='<p>Now retell the story in Dutch.</p>';board.innerHTML='';promptUI(board,items[0],{p:'Retell the story in Dutch.',a:items[0].a,h:'',m:items[0].m,r:items[0].r,skill:items[0].skill,signal:'retained'},function(answ){var m2=matchAnswer(answ,items[0].a);if(m2.ok){recordGameAttempt(items[0],'retained',2,false,false);ses.score.retained++;}else{recordGameAttempt(items[0],'miss',0,true,false);ses.score.miss++;}ses.finished=true;finishGame(ses);});}
    else {$('ses-feedback').innerHTML='<div class="feedback model"><p>Try again.</p><p>'+esc(items[0].m)+'</p></div>';recordGameAttempt(items[0],'miss',0,true,false);ses.score.miss++;}
  };
  function render(){items.forEach(function(it,ix){var row=list.children[ix];row.innerHTML='<span style="width:24px;text-align:center">'+(ix+1)+'.</span><span style="flex:1">'+esc(items[order[ix]].p)+'</span>';var up=document.createElement('button');up.type='button';up.className='btn';up.textContent='&#9650;';up.style.width='34px';up.onclick=function(){if(ix>0){var tmp=order[ix-1];order[ix-1]=order[ix];order[ix]=tmp;render();}};var dn=document.createElement('button');dn.type='button';dn.className='btn';dn.textContent='&#9660;';dn.style.width='34px';dn.onclick=function(){if(ix<order.length-1){var tmp=order[ix+1];order[ix+1]=order[ix];order[ix]=tmp;render();}};row.appendChild(up);row.appendChild(dn);});}
}
export function promptUI(container,item,onSubmit,onHint,onReplay){
  container.innerHTML='';
  var t=document.createElement('p');t.textContent=item.p;t.lang='nl';container.appendChild(t);
  var ta=document.createElement('textarea');ta.rows=3;ta.placeholder='Type your answer in Dutch';ta.lang='nl';container.appendChild(ta);
  var hd=document.createElement('div');hd.className='hint';hd.id='ses-hint-text';container.appendChild(hd);
  var ctrl=document.createElement('div');ctrl.className='ses-controls';
  var hb=document.createElement('button');hb.className='btn ghost';hb.id='ses-hint';hb.textContent='Hint';hb.onclick=function(){hd.textContent='Hint: '+esc(item.hint);};
  var rb=document.createElement('button');rb.className='btn ghost';rb.id='ses-replay';rb.textContent='Replay audio';rb.setAttribute('aria-label','Replay Dutch audio');rb.onclick=function(){if(item.audio)speak(item.audio);};
  var sb=document.createElement('button');sb.className='btn primary';sb.id='ses-submit';sb.textContent='Submit';sb.onclick=function(){sb.disabled=true;onSubmit(ta.value);};
  ctrl.appendChild(hb);ctrl.appendChild(rb);ctrl.appendChild(sb);container.appendChild(ctrl);
  ta.focus();
  return {ta:ta,submit:sb};
}
