// @ts-nocheck
// 页面行为模块：从 boost/difference-multiple-problems.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>{const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):r.toFixed(2).replace(/0$/,'')};
let mode='two';
const cDiff=$('#cDiff'),cK=$('#cK'),barS=$('#barS'),barB=$('#barB'),ruler=$('#ruler');
function seg(cls,pct,label){return `<div class="fseg ${cls}" style="width:${pct}%">${pct>7?label:''}</div>`;}
function drawRuler(maxVal){
  // draw ticks every unit up to maxVal, majors every step that keeps <=12 majors
  let h='';const step=Math.max(1,Math.ceil(maxVal/10));
  for(let v=0;v<=maxVal;v++){
    const pct=v/maxVal*100;const major=(v%step===0);
    h+=`<i class="tick ${major?'major':''}" style="left:${pct}%">${major?`<b>${v}</b>`:''}</i>`;
  }
  ruler.innerHTML=h;
}
function render(){
  let D=+cDiff.value,K=+cK.value;
  // enforce D divisible by (K-1)
  const denom=K-1;if(D%denom!==0){D=Math.max(denom,Math.round(D/denom)*denom);}
  cDiff.value=D;
  $('#oDiff').value=D;$('#oK').value=K;
  const unit=D/denom, small=unit, big=unit*K;
  const scaleMax=big;
  let hint,expr,res;
  // bars: small = unit; big = unit + diff(=D)
  const wS=small/scaleMax*100, wSbase=small/scaleMax*100, wD=D/scaleMax*100;
  barS.innerHTML=seg('s',wS,'小数 '+fmt(small));
  barB.innerHTML=seg('s',wSbase,fmt(small))+seg('d',wD,'差 '+D);
  drawRuler(scaleMax);
  if(mode==='two'){
    hint='求两数：差 ÷ (倍数−1)＝1 份';expr=`${D} ÷ (${K}−1)`;
    res=`大数比小数多 <b>${denom}</b> 份，这就是差。小数＝<b>${D}÷${denom}＝${fmt(small)}</b>，大数＝<b>${fmt(small)}×${K}＝${fmt(big)}</b>。验算 ${fmt(big)}−${fmt(small)}＝${D}。`;
  }else if(mode==='big'){
    hint='先求大数：大数＝一份×倍数';expr=`${D}÷(${K}−1)×${K}`;
    res=`1 份 <b>${D}÷${denom}＝${fmt(small)}</b>，大数是 ${K} 份：<b>${fmt(small)}×${K}＝${fmt(big)}</b>。`;
  }else{
    hint='变式：先从题里读出差与倍数';expr=`小数＝${D}÷(${K}−1)`;
    res=`许多题要先理出“差”和“倍数”。这里差 <b>${D}</b>、倍数 <b>${K}</b>。小数＝<b>${D}÷${denom}＝${fmt(small)}</b>，大数＝${fmt(big)}。像“各加减若干后仍是几倍”，要先把差还原成不变的量。`;
  }
  $('#s1').textContent=fmt(small);$('#st2').firstChild.textContent='大数';$('#s2').textContent=fmt(big);$('#s3').textContent=denom+' 份';
  $('#hint').textContent=hint;$('#expr').textContent=expr;$('#result').innerHTML=res;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render()});
[cDiff,cK].forEach(el=>el.oninput=render);
const ri=(a,b,s=1)=>{const n=Math.floor((b-a)/s)+1;return a+s*Math.floor(Math.random()*n)};
$('#rand').onclick=()=>{const K=ri(2,9,1);const unit=ri(2,20,1);cK.value=K;cDiff.value=unit*(K-1);render()};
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
