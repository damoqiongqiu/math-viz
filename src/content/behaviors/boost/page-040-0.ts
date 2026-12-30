// @ts-nocheck
// 页面行为模块：从 boost/age-problems.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>{const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):r.toFixed(2).replace(/0$/,'')};
let mode='slide';
const cDad=$('#cDad'),cKid=$('#cKid'),cY=$('#cY'),cK=$('#cK');
const tDad=$('#tDad'),tKid=$('#tKid');
function drawBars(dad,kid){
  const mx=Math.max(dad,kid,1);
  tDad.style.width=Math.max(8,dad/mx*100)+'%';tDad.textContent=fmt(dad);
  tKid.style.width=Math.max(8,kid/mx*100)+'%';tKid.textContent=fmt(kid);
  $('#aDad').textContent=fmt(dad)+' 岁';$('#aKid').textContent=fmt(kid)+' 岁';
}
function render(){
  let dadN=+cDad.value,kidN=+cKid.value;
  if(kidN>=dadN)kidN=dadN-1,cKid.value=kidN;
  const gap=dadN-kidN;
  $('#oDad').value=dadN;$('#oKid').value=kidN;
  $('#s1').textContent=gap;
  let hint,expr,res,warn=false;
  if(mode==='slide'){
    $('#ctlY').style.display='';$('#ctlK').style.display='none';$('#ctlDad').style.display='';$('#ctlKid').style.display='';
    let Y=+cY.value;$('#oY').value=Y;
    let dad=dadN+Y,kid=kidN+Y;
    if(kid<0){Y=-kidN;dad=dadN+Y;kid=0;cY.value=Y;$('#oY').value=Y;}
    drawBars(dad,kid);
    const mult=kid>0?dad/kid:Infinity;
    $('#st2').firstChild.textContent='此刻倍数';$('#s2').textContent=kid>0?fmt(mult)+' 倍':'—';
    $('#st3').firstChild.textContent='经过年数';$('#s3').textContent=(Y>=0?Y+' 年后':(-Y)+' 年前');
    $('#gapMark').textContent='年龄差 '+gap+'（不变）';
    $('#years').innerHTML=`此刻：父 <b>${fmt(dad)}</b>、子 <b>${fmt(kid)}</b>，差 <b>${gap}</b>`;
    hint='时间轴：拉动年数，差始终不变';expr=`${fmt(dad)}−${fmt(kid)}＝${gap}`;
    res=`过了 <b>${Y>=0?Y+' 年':(-Y)+' 年前'}</b>，父 ${fmt(dad)}、子 ${fmt(kid)}，年龄差还是 <b>${gap}</b>；${kid>0?`此刻父是子的 <b>${fmt(mult)}</b> 倍`:'（子还未出生，倍数无意义）'}。差不变，倍数在变。`;
  }else if(mode==='when'){
    $('#ctlY').style.display='none';$('#ctlK').style.display='';$('#ctlDad').style.display='';$('#ctlKid').style.display='';
    const k=+cK.value;$('#oK').value=k;
    // when dad = k*kid: kid_then = gap/(k-1); Y = kid_then - kidN
    const kidThen=gap/(k-1), Y=kidThen-kidN, dadThen=kidThen*k;
    drawBars(dadThen,kidThen);
    $('#st2').firstChild.textContent='目标倍数';$('#s2').textContent=k+' 倍';
    $('#st3').firstChild.textContent='需经过';$('#s3').textContent=(Y>=0?fmt(Y)+' 年后':fmt(-Y)+' 年前');
    $('#gapMark').textContent='年龄差 '+gap+'（不变）';
    $('#years').innerHTML=`那一年：父 <b>${fmt(dadThen)}</b>、子 <b>${fmt(kidThen)}</b>`;
    hint='求年份：k 倍时差＝(k−1)份';expr=`子那年＝${gap}÷(${k}−1)`;
    if(k*kidN<=dadN){ // future or now
      res=`要父是子的 <b>${k}</b> 倍，那一年子的年龄＝差÷(k−1)＝<b>${gap}÷${k-1}＝${fmt(kidThen)}</b>，比现在<b>${Y>=0?'大'+fmt(Y):'小'+fmt(-Y)}</b>，即 <b>${Y>=0?fmt(Y)+' 年后':fmt(-Y)+' 年前'}</b>（父 ${fmt(dadThen)}、子 ${fmt(kidThen)}）。`;
    }else{
      warn=true;
      res=`现在父已不足子的 ${k} 倍（差 ${gap} 太小），要 ${k} 倍得回到 <b>${fmt(-Y)} 年前</b>：那年子 ${fmt(kidThen)}、父 ${fmt(dadThen)}。倍数只会随年岁变小。`;
    }
  }else{
    $('#ctlY').style.display='none';$('#ctlK').style.display='';$('#ctlDad').style.display='none';$('#ctlKid').style.display='none';
    // by gap & multiple: kid = gap/(k-1), dad = kid*k. use gap from current sliders' difference but let gap be driven by dad-kid; show pure差倍
    const k=+cK.value;$('#oK').value=k;
    const kid=gap/(k-1), dad=kid*k;
    drawBars(dad,kid);
    $('#st2').firstChild.textContent='倍数';$('#s2').textContent=k+' 倍';
    $('#st3').firstChild.textContent='小年龄';$('#s3').textContent=fmt(kid)+' 岁';
    $('#gapMark').textContent='年龄差 '+gap;
    $('#years').innerHTML=`满足 ${k} 倍时：父 <b>${fmt(dad)}</b>、子 <b>${fmt(kid)}</b>`;
    hint='由差与倍：小年龄＝差÷(倍−1)';expr=`${gap}÷(${k}−1)`;
    res=`年龄差 <b>${gap}</b> 不变。某年父是子的 ${k} 倍时，子＝差÷(k−1)＝<b>${gap}÷${k-1}＝${fmt(kid)}</b>，父＝<b>${fmt(kid)}×${k}＝${fmt(dad)}</b>。`;
  }
  $('#hint').textContent=hint;$('#expr').textContent=expr;
  const rEl=$('#result');rEl.innerHTML=res;rEl.classList.toggle('warn',warn);
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render()});
[cDad,cKid,cY,cK].forEach(el=>el.oninput=render);
const ri=(a,b,s=1)=>{const n=Math.floor((b-a)/s)+1;return a+s*Math.floor(Math.random()*n)};
$('#rand').onclick=()=>{const kid=ri(1,20,1);const dad=kid+ri(18,40,1);cDad.value=Math.min(60,dad);cKid.value=kid;cY.value=ri(-Math.min(8,kid),20,1);render()};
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
