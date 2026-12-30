// @ts-nocheck
// 页面行为模块：从 boost/meeting-problems.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>{const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):r.toFixed(2).replace(/0$/,'')};
let mode='same';
const cD=$('#cD'),cA=$('#cA'),cB=$('#cB'),cX=$('#cX');
const pfA=$('#pfA'),pfB=$('#pfB'),pfMeet=$('#pfMeet');
// track geometry: 甲起点 3%, 乙起点 97% (train right edge). meeting fraction from A.
function place(f){ // f = fraction of distance from A (0..1)
  const min=4,max=96;const x=min+(max-min)*f;
  const field=$('.playfield'),W=field?field.clientWidth:1,w=pfA.offsetWidth||58;
  const xPx=Math.max(w,Math.min(W-w,W*x/100));
  pfA.style.left=(xPx-w)+'px';
  pfB.style.right='auto';pfB.style.left=xPx+'px';
  pfMeet.style.left=(xPx/W*100)+'%';
}
function render(){
  const D=+cD.value,A=+cA.value,B=+cB.value,X=+cX.value,sum=A+B;
  $('#oD').value=D;$('#oA').value=A;$('#oB').value=B;$('#oX').value=fmt(X);
  $('#sSum').textContent=sum+' 千米/时';
  let hint,expr,res,meetT,fromA,pct;
  if(mode==='same'){
    $('#extraCtl').style.display='none';
    meetT=D/sum; fromA=A*meetT;
    hint='同时相向：直接用速度和';
    expr=`${D} ÷ (${A}＋${B})`;
    $('#midStat').firstChild.textContent='相遇时间';
    $('#sMid').textContent=fmt(meetT)+' 时';
    $('#endStat').firstChild.textContent='相遇点距A';
    $('#sEnd').textContent=fmt(fromA)+' 千米';
    res=`两车靠近速度 <b>${sum}</b> 千米/时，用 <b>${D}÷${sum}＝${fmt(meetT)}</b> 时相遇，相遇点距 A 地 <b>${fmt(fromA)}</b> 千米。`;
    place(fromA/D);
  }else if(mode==='delay'){
    $('#extraCtl').style.display='';
    $('#extraLbl').firstChild.textContent='乙晚出发（时）';
    cX.min=0;cX.max=4;cX.step=0.5;
    const headA=A*X; const remain=Math.max(0,D-headA);
    const t2=remain/sum; meetT=X+t2; fromA=headA+A*t2;
    hint='乙晚出发：甲先独走一段，再一起靠近';
    expr=`(${D}−${A}×${fmt(X)}) ÷ (${A}＋${B})`;
    $('#midStat').firstChild.textContent='总相遇时间';
    $('#sMid').textContent=fmt(meetT)+' 时';
    $('#endStat').firstChild.textContent='相遇点距A';
    $('#sEnd').textContent=fmt(fromA)+' 千米';
    res=`甲先走 <b>${A}×${fmt(X)}＝${fmt(headA)}</b> 千米，剩 <b>${fmt(remain)}</b> 千米两车合走，再过 <b>${fmt(t2)}</b> 时相遇。从甲出发共 <b>${fmt(meetT)}</b> 时。`;
    place(Math.min(1,fromA/D));
  }else{ // pass: 相遇后继续行驶 X 时，看两车拉开多远
    $('#extraCtl').style.display='';
    $('#extraLbl').firstChild.textContent='相遇后再走（时）';
    cX.min=0;cX.max=4;cX.step=0.5;
    meetT=D/sum; fromA=A*meetT;
    const apart=sum*X; // after meeting, moving apart at same speed sum
    hint='相遇后继续：再按速度和拉开距离';
    expr=`相遇后 ${A}＋${B}＝${sum}，每时拉开 ${sum}`;
    $('#midStat').firstChild.textContent='相遇时间';
    $('#sMid').textContent=fmt(meetT)+' 时';
    $('#endStat').firstChild.textContent='再走后相距';
    $('#sEnd').textContent=fmt(apart)+' 千米';
    res=`相遇发生在 <b>${fmt(meetT)}</b> 时。之后两车继续前进、互相远离，每时又拉开 <b>${sum}</b> 千米，再走 <b>${fmt(X)}</b> 时相距 <b>${fmt(apart)}</b> 千米。`;
    // animate: show them having crossed, offset by X
    const off=Math.min(0.42,(apart/D)/2);
    place(0.5); // draw meeting center then nudge apart
    const field=$('.playfield'),W=field?field.clientWidth:1,w=pfA.offsetWidth||58;
    const center=Math.max(w,Math.min(W-w,W*0.5)),sep=Math.max(0,Math.min(W-2*w,off*0.9*W));
    pfA.style.left=Math.min(W-w,center+sep)+'px';
    pfB.style.right='auto';pfB.style.left=Math.max(0,center-sep-w)+'px';
  }
  $('#hint').textContent=hint;$('#expr').textContent=expr;$('#result').innerHTML=res;
  pfMeet.classList.toggle('on',mode!=='pass');
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;if(mode!=='same')cX.value=1;render()});
[cD,cA,cB,cX].forEach(el=>el.oninput=render);
const ri=(a,b,s=1)=>{const n=Math.floor((b-a)/s)+1;return a+s*Math.floor(Math.random()*n)};
$('#rand').onclick=()=>{cD.value=ri(80,600,10);cA.value=ri(20,120,5);cB.value=ri(20,120,5);cX.value=ri(0,4,1);render()};
// quiz
let solved=new Set();
$$('.question').forEach((q,i)=>{
  const btn=q.querySelector('button'),inp=q.querySelector('input'),fb=q.querySelector('.feedback');
  const target=+q.dataset.answer,tol=+q.dataset.tol;
  const check=()=>{
    const v=parseFloat(inp.value);
    if(isNaN(v)){q.classList.remove('correct');q.classList.add('wrong');fb.textContent='先填一个数再判断哦。';solved.delete(i);}
    else if(Math.abs(v-target)<=tol){q.classList.add('correct');q.classList.remove('wrong');fb.textContent='答对了！'+q.querySelector('h3').textContent+' → '+fmt(target);solved.add(i);}
    else{q.classList.add('wrong');q.classList.remove('correct');fb.textContent='再想想：'+q.querySelector('.feedback').dataset.tip;solved.delete(i);}
    $('#score').textContent=solved.size;
  };
  fb.dataset.tip=fb.textContent;
  btn.onclick=check;
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')check();});
});
$('#resetQuiz').onclick=()=>{solved.clear();$('#score').textContent=0;$$('.question').forEach(q=>{q.classList.remove('correct','wrong');q.querySelector('input').value='';const fb=q.querySelector('.feedback');fb.textContent=fb.dataset.tip;});};
render();
// hero idle animation
let ht=0;setInterval(()=>{ht=(ht+1)%2;const A=$('#heroA'),B=$('#heroB'),s=$('#heroSpark');if(ht){A.style.left='40%';B.style.left='46%';s.classList.add('on');}else{A.style.left='4%';B.style.left='78%';s.classList.remove('on');}},1800);

// <<<PAGE_BEHAVIOR_END>>>
}
