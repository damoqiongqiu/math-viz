// @ts-nocheck
// 页面行为模块：从 boost/proportional-allocation.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>{const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):r.toFixed(2).replace(/0$/,'')};
let mode='twoShare';
const cTotal=$('#cTotal'),cA=$('#cA'),cB=$('#cB'),cC=$('#cC'),band=$('#band'),ruler=$('#ruler');
const COLORS=['c1','c2','c3'];
function render(){
  const TOTAL=+cTotal.value,A=+cA.value,B=+cB.value,C=+cC.value;
  $('#oTotal').value=TOTAL;$('#oA').value=A;$('#oB').value=B;$('#oC').value=C;
  const three=(mode==='threeShare');
  $('#ctlC').style.display=three?'':'none';
  const ratios=three?[A,B,C]:[A,B];
  const names=three?['甲','乙','丙']:['甲','乙'];
  const parts=ratios.reduce((s,x)=>s+x,0);
  const unit=TOTAL/parts;
  // build the color band
  let bh='',rh='';
  ratios.forEach((r,i)=>{
    const val=unit*r;
    bh+=`<div class="seg ${COLORS[i]}" style="flex:${r}">${fmt(val)}<small>${r} 份</small></div>`;
    rh+=`<div style="flex:${r}">${names[i]}</div>`;
  });
  band.innerHTML=bh;ruler.innerHTML=rh;
  // stats + labels + expr + hint + result
  let hint,expr,res;
  const ratioStr=ratios.join(':');
  const sumStr=ratios.join('＋');
  if(mode==='twoShare'){
    hint='两量按比：总量 ÷ 总份数 ＝ 每份';
    expr=`${TOTAL} ÷ (${sumStr})`;
    const big=unit*Math.max(A,B),small=unit*Math.min(A,B);
    $('#st3').firstChild.textContent='较大量';$('#s3').textContent=fmt(big);
    res=`比 ${ratioStr}，总份数＝<b>${sumStr}＝${parts}</b> 份。每份＝<b>${TOTAL}÷${parts}＝${fmt(unit)}</b>；甲＝${fmt(unit*A)}，乙＝${fmt(unit*B)}。较大量＝<b>${fmt(big)}</b>，较小量＝${fmt(small)}。`;
  }else if(mode==='threeShare'){
    hint='三量按比：每份 × 各自份数';
    expr=`${TOTAL} ÷ (${sumStr})`;
    const mx=Math.max(A,B,C),biggest=unit*mx;
    $('#st3').firstChild.textContent='最大量';$('#s3').textContent=fmt(biggest);
    res=`比 ${ratioStr}，总份数＝<b>${sumStr}＝${parts}</b> 份，每份＝<b>${TOTAL}÷${parts}＝${fmt(unit)}</b>。甲＝${fmt(unit*A)}，乙＝${fmt(unit*B)}，丙＝${fmt(unit*C)}。最大的一份＝<b>${fmt(biggest)}</b>。`;
  }else{
    // backTotal：已知每一份的大小（＝总量÷总份数），反推总量＝每份×总份数
    hint='反求总量：每份 × 总份数 ＝ 总量';
    expr=`${fmt(unit)} × (${sumStr})`;
    $('#st3').firstChild.textContent='反求总量';$('#s3').textContent=fmt(unit*parts);
    res=`已知每一份是 <b>${fmt(unit)}</b>（即总量的 ${TOTAL}÷${parts}），比 ${ratioStr} 共 <b>${parts}</b> 份。反推总量＝<b>${fmt(unit)}×${parts}＝${fmt(unit*parts)}</b>，正好等于总量 ${TOTAL}，验证成立。`;
  }
  $('#s1').textContent=fmt(unit);
  $('#s2').textContent=parts+' 份';
  $('#hint').textContent=hint;$('#expr').textContent=expr;$('#result').innerHTML=res;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render();});
[cTotal,cA,cB,cC].forEach(el=>el.oninput=render);
const ri=(a,b,s=1)=>{const n=Math.floor((b-a)/s)+1;return a+s*Math.floor(Math.random()*n)};
$('#rand').onclick=()=>{
  const A=ri(1,6),B=ri(1,6),C=ri(1,6);
  const three=(mode==='threeShare');
  const parts=three?(A+B+C):(A+B);
  const unit=ri(3,20);
  cA.value=A;cB.value=B;cC.value=C;cTotal.value=unit*parts;render();
};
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

// <<<PAGE_BEHAVIOR_END>>>
}
