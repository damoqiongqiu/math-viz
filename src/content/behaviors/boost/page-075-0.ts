// @ts-nocheck
// 页面行为模块：从 boost/pursuit-problems.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>{const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):r.toFixed(2).replace(/0$/,'')};
let mode='together';
const cF=$('#cF'),cS=$('#cS'),cX=$('#cX');
const rF=$('#rF'),rS=$('#rS'),catchEl=$('#catch'),markF=$('#markF'),markS=$('#markS');
// geometry helper: position 0..1 -> left percent (4%..90%)
const px=f=>4+Math.max(0,Math.min(1,f))*86;
function render(){
  const F=+cF.value,S=+cS.value,X=+cX.value,diff=F-S;
  $('#oF').value=F;$('#oS').value=S;$('#oX').value=X;
  $('#sDiff').textContent=diff+' /分';
  let hint,expr,res,warn=false,chase,catchT,fromF;
  if(mode==='together'){
    $('#extraCtl').style.display='none';
    // same spot same time: fast can never be "behind"; frame as fast chasing a head-start of慢? -> treat as no gap: they run together, fast pulls ahead.
    hint='同地同时：快者一路领先，无需追及';
    expr=`速度差 ${F}−${S}＝${diff}`;
    if(diff>0){
      res=`两人同地同时出发，快者每分多走 <b>${diff}</b> 米，一路领先、并不存在“追”。要产生追及，得让慢者先领先一段或先出发。`;
    }else{
      res=`快者不比慢者快，永远追不上，也拉不开。`;warn=true;
    }
    markF.style.left=px(0)+'%';markS.style.left=px(0)+'%';
    rF.style.left=px(0.6)+'%';rS.style.left=px(0.4)+'%';
    catchEl.classList.remove('on');
    $('#midStat').firstChild.textContent='速度差';$('#sMid').textContent=diff+' /分';
    $('#endStat').firstChild.textContent='是否追及';$('#sEnd').textContent=diff>0?'一路领先':'追不上';
  }else if(mode==='gap'){
    $('#extraCtl').style.display='';$('#extraLbl').firstChild.textContent='初始差距（米）';
    cX.min=0;cX.max=1000;cX.step=20;
    hint='相距一段：慢者领先，快者从后追';
    expr=`${X} ÷ (${F}−${S})`;
    if(diff>0){
      catchT=X/diff; fromF=F*catchT;
      res=`慢者领先 <b>${X}</b> 米。速度差 <b>${diff}</b> 米/分，用 <b>${X}÷${diff}＝${fmt(catchT)}</b> 分追上，追上处离快者起点 <b>${fmt(fromF)}</b> 米。`;
      markF.style.left=px(0)+'%';markS.style.left=px(X/ (X+ (F*(X/diff)) ) )+'%';
      rF.style.left=px(0.86)+'%';rS.style.left=px(0.86)+'%';catchEl.style.left=px(0.86)+'%';catchEl.classList.add('on');
      $('#midStat').firstChild.textContent='追及时间';$('#sMid').textContent=fmt(catchT)+' 分';
      $('#endStat').firstChild.textContent='追上处距快起点';$('#sEnd').textContent=fmt(fromF)+' 米';
    }else{
      res=`快者速度不大于慢者，差距只会越来越大，追不上。`;warn=true;
      rF.style.left=px(0.1)+'%';rS.style.left=px(0.6)+'%';catchEl.classList.remove('on');
      $('#midStat').firstChild.textContent='追及时间';$('#sMid').textContent='—';
      $('#endStat').firstChild.textContent='结果';$('#sEnd').textContent='追不上';
    }
  }else{ // delay: slow leaves first for X minutes
    $('#extraCtl').style.display='';$('#extraLbl').firstChild.textContent='慢者先走（分）';
    cX.min=0;cX.max=12;cX.step=1;
    hint='慢者先走：先算领先量，再用速度差追';
    const lead=S*X;
    expr=`(${S}×${fmt(X)}) ÷ (${F}−${S})`;
    if(diff>0){
      catchT=lead/diff; fromF=F*catchT;
      res=`慢者先走 <b>${S}×${fmt(X)}＝${fmt(lead)}</b> 米。快者速度差 <b>${diff}</b> 米/分，用 <b>${fmt(lead)}÷${diff}＝${fmt(catchT)}</b> 分追上（从快者出发算起）。`;
      markF.style.left=px(0)+'%';markS.style.left=px(0)+'%';
      rF.style.left=px(0.86)+'%';rS.style.left=px(0.86)+'%';catchEl.style.left=px(0.86)+'%';catchEl.classList.add('on');
      $('#midStat').firstChild.textContent='追及时间';$('#sMid').textContent=fmt(catchT)+' 分';
      $('#endStat').firstChild.textContent='追上处距起点';$('#sEnd').textContent=fmt(fromF)+' 米';
    }else{
      res=`快者速度不大于慢者，追不上。`;warn=true;
      rF.style.left=px(0.1)+'%';rS.style.left=px(0.6)+'%';catchEl.classList.remove('on');
      $('#midStat').firstChild.textContent='追及时间';$('#sMid').textContent='—';
      $('#endStat').firstChild.textContent='结果';$('#sEnd').textContent='追不上';
    }
  }
  $('#hint').textContent=hint;$('#expr').textContent=expr;
  const rEl=$('#result');rEl.innerHTML=res;rEl.classList.toggle('warn',warn);
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;if(mode==='gap')cX.value=200;if(mode==='delay')cX.value=6;render()});
[cF,cS,cX].forEach(el=>el.oninput=render);
const ri=(a,b,s=1)=>{const n=Math.floor((b-a)/s)+1;return a+s*Math.floor(Math.random()*n)};
$('#rand').onclick=()=>{cF.value=ri(30,160,5);cS.value=ri(20,150,5);if(mode==='gap')cX.value=ri(0,1000,20);if(mode==='delay')cX.value=ri(0,12,1);render()};
// quiz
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
// hero idle animation
let ht=0;setInterval(()=>{ht=(ht+1)%2;const f=document.querySelector('.dotrunner.fast'),s=document.querySelector('.dotrunner.slow');if(ht){f.style.left='72%';s.style.left='74%';}else{f.style.left='2%';s.style.left='20%';}},1500);

// <<<PAGE_BEHAVIOR_END>>>
}
