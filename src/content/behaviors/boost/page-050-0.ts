// @ts-nocheck
// 页面行为模块：从 boost/winning-strategies.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>{const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):r.toFixed(2).replace(/0$/,'')};
let mode='last';

/* 装饰性 hero 棋盘：12 个棋子，m=3 -> 剩余数为 4 的倍数处高亮为安全位 */
(function(){
  const hb=$('#heroBoard');let h='';const M=3,total=12;
  for(let i=0;i<total;i++){const remAfter=total-1-i;const safe=(remAfter%(M+1)===0);h+='<span class="pc'+(safe?' safe':'')+'"></span>';}
  hb.innerHTML=h;
})();

const cN=$('#cN'),cM=$('#cM'),arena=$('#arena'),playbar=$('#playbar');
let game=null; // 交互对弈状态 {n,m,turn,over,winner}

/* 静态展示：一排棋子，剩余数为 (m+1) 倍数处为安全位（金色） */
function buildArena(N,M){
  let h='';
  for(let i=0;i<N;i++){
    const remAfter=N-1-i;
    const safe=(remAfter%(M+1)===0);
    h+='<span class="tk'+(safe?' safe':'')+'"></span>';
  }
  arena.innerHTML=h;
}

function render(){
  let N=+cN.value,M=+cM.value;
  if(M>=N){M=Math.max(1,N-1);cM.value=M;} // 至少留 1 个可玩
  $('#oN').value=N;$('#oM').value=M;
  const base=M+1,rem=N%base;
  $('#axR').textContent='共 '+N+' 个';
  $('#sM').textContent=M;
  $('#sMod').textContent=rem;
  $('#sJudge').style.color='';
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));

  if(mode==='last'){
    playbar.style.display='none';
    buildArena(N,M);
    $('#hint').textContent='金色棋子就是安全位置（(m+1) 的倍数）';
    $('#expr').textContent='(m+1) ＝ '+base;
    $('#sJudgeLbl').textContent='安全位数量';
    let safeCount=0;for(let r=base;r<N;r+=base)safeCount++;
    $('#sJudge').textContent=safeCount+' 个';
    $('#result').innerHTML='每次最多取 <b>'+M+'</b> 个，取到最后一个者胜。安全位是 <b>'+base+' 的倍数</b>（金色）。先手若想赢，第一步应取 <b>N mod (m+1)＝'+N+' mod '+base+'＝'+rem+'</b> 个'+(rem===0?'——可惜此时余 0，无子可送进安全位，先手必败。':'，把剩下 <b>'+(N-rem)+'</b> 个（正好是 '+base+' 的倍数）留给对手。');
  }else if(mode==='judge'){
    playbar.style.display='none';
    buildArena(N,M);
    $('#hint').textContent='看 N 能否被 (m+1) 整除：整除则先手败';
    $('#expr').textContent=N+' mod '+base+' ＝ '+rem;
    $('#sJudgeLbl').textContent='先手判断';
    const win=rem!==0;
    $('#sJudge').textContent=win?'必胜':'必败';
    $('#sJudge').style.color=win?'var(--green)':'var(--red)';
    $('#result').innerHTML= win
      ? '<b>'+N+' mod '+base+'＝'+rem+'≠0</b>，先手必胜！第一步取 <b>'+rem+'</b> 个，剩 <b>'+(N-rem)+'</b> 个（'+base+' 的倍数）交给对手，之后每轮把对手取的补足到 '+base+'，稳赢。'
      : '<b>'+N+' mod '+base+'＝0</b>，N 恰是 '+base+' 的倍数。先手一动就破坏倍数，聪明的后手会把局面补回 '+base+' 的倍数——<b>先手必败，后手必胜</b>。';
  }else{ // play：交互对弈演示
    $('#hint').textContent='点棋子或按下方按钮取子，系统按必胜策略应对';
    $('#expr').textContent='对弈中 · m＝'+M;
    $('#sJudgeLbl').textContent='当前局面';
    startGame(N,M);
  }
}

/* ---- 交互对弈逻辑 ---- */
function startGame(N,M){
  game={n:N,m:M,turn:'you',over:false,winner:null,total:N};
  playbar.style.display='flex';
  $$('#playbar .take').forEach(b=>{b.style.display=(+b.dataset.t<=M)?'':'none';});
  drawGame();
}
function drawGame(){
  const {m,n,total}=game,base=m+1;
  let h='';
  for(let i=0;i<total;i++){
    const remAfter=total-1-i;
    const safe=(remAfter%base===0);
    const gone=i>=n; // 从左端起前 (total-n) 颗已取走
    let cls='tk'+(safe?' safe':'');
    if(gone)cls+=' gone';
    else if(game.turn==='you'&&!game.over)cls+=' pick';
    h+='<span class="'+cls+'" data-pos="'+i+'"></span>';
  }
  arena.innerHTML=h;
  if(game.turn==='you'&&!game.over){
    const rest=$$('#arena .tk:not(.gone)');
    rest.forEach((el,j)=>{
      el.onclick=()=>{const take=rest.length-j;if(take>=1&&take<=game.m)humanTake(take);};
    });
  }
  $$('#playbar .take').forEach(b=>{b.disabled=(game.turn!=='you'||game.over||+b.dataset.t>game.n);});
  updateTurnLabel();
}
function updateTurnLabel(){
  const t=$('#turnLbl'),base=game.m+1,rem=game.n%base;
  if(game.over){
    $('#sJudge').textContent=game.winner==='you'?'你赢了':'系统赢了';
    $('#sJudge').style.color=game.winner==='you'?'var(--green)':'var(--red)';
    t.textContent=game.winner==='you'?'★ 你取到最后一个，赢了！':'系统取到最后一个，你输了';
    t.style.color=game.winner==='you'?'var(--green)':'var(--red)';
    $('#result').innerHTML=game.winner==='you'
      ? '漂亮！你守住了安全位，把最后一个收入囊中。想再赢，就永远让对手面对 <b>'+base+' 的倍数</b>。'
      : '这一局系统守住了 <b>'+base+' 的倍数</b>。留意：开局 <b>N mod '+base+'＝'+(game.total%base)+'</b>，若不为 0，先手先取这么多才有机会。';
  }else{
    $('#sJudge').textContent='剩 '+game.n+' 个';
    $('#sJudge').style.color='';
    t.textContent=game.turn==='you'?('该你取（1~'+game.m+' 个）'):'系统思考中…';
    t.style.color='var(--gold)';
    $('#result').innerHTML='当前剩 <b>'+game.n+'</b> 个，<b>'+game.n+' mod '+base+'＝'+rem+'</b>。'+(rem===0?'你正面对安全位（倍数），处于劣势——除非系统失误。':'你正踩在必胜位，取走 <b>'+rem+'</b> 个即可把倍数留给系统。');
  }
}
function humanTake(k){
  if(!game||game.over||game.turn!=='you')return;
  game.n-=k;
  if(game.n<=0){game.n=0;game.over=true;game.winner='you';drawGame();return;}
  game.turn='ai';drawGame();
  setTimeout(aiMove,650);
}
function aiMove(){
  if(!game||game.over)return;
  const base=game.m+1,rem=game.n%base;
  let k=rem===0?1:rem; // 有必胜走法就走，否则被迫取 1
  if(k>game.m)k=game.m;if(k<1)k=1;
  game.n-=k;
  if(game.n<=0){game.n=0;game.over=true;game.winner='ai';game.turn='you';drawGame();return;}
  game.turn='you';drawGame();
}
$$('#playbar .take').forEach(b=>{b.onclick=()=>humanTake(+b.dataset.t);});
$('#newGame').onclick=()=>startGame(+cN.value,+cM.value);

$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render();});
[cN,cM].forEach(el=>el.oninput=render);

/* ---- 练习评分 ---- */
let solved=new Set();
$$('.question').forEach((q,i)=>{
  const btn=q.querySelector('button'),inp=q.querySelector('input'),fb=q.querySelector('.feedback');
  const target=+q.dataset.answer,tol=+q.dataset.tol;fb.dataset.tip=fb.textContent;
  const check=()=>{
    const v=parseFloat(inp.value);
    if(isNaN(v)){q.classList.remove('correct');q.classList.add('wrong');fb.textContent='先填一个数再判断哦。';solved.delete(i);}
    else if(Math.abs(v-target)<=tol){q.classList.add('correct');q.classList.remove('wrong');fb.textContent='答对了！'+q.querySelector('h3').textContent+' → '+fmt(target);solved.add(i);}
    else{q.classList.add('wrong');q.classList.remove('correct');fb.textContent='再想想：'+fb.dataset.tip;solved.delete(i);}
    $('#score').textContent=solved.size;
  };
  btn.onclick=check;inp.addEventListener('keydown',e=>{if(e.key==='Enter')check();});
});
$('#resetQuiz').onclick=()=>{solved.clear();$('#score').textContent=0;$$('.question').forEach(q=>{q.classList.remove('correct','wrong');q.querySelector('input').value='';const fb=q.querySelector('.feedback');fb.textContent=fb.dataset.tip;});};

render();
})();

// <<<PAGE_BEHAVIOR_END>>>
}
