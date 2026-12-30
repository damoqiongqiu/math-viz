// @ts-nocheck
// 页面行为模块：从 boost/fraction-word-problems.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>{const r=Math.round(n*1e6)/1e6;return Number.isInteger(r)?String(r):(Math.round(n*100)/100).toString();};
let mode='part';
const cTotal=$('#cTotal'),cNum=$('#cNum'),cDen=$('#cDen'),ruler=$('#ruler'),scale=$('#scale');
function buildRuler(den,usedKind,usedCount){
  let h='';
  for(let i=0;i<den;i++){
    const on=i<usedCount;
    h+='<div class="seg '+(on?usedKind:'ghost')+'" style="flex-basis:'+(100/den)+'%"></div>';
  }
  ruler.innerHTML=h;
  let sh='';
  for(let i=0;i<den;i++)sh+='<span>'+(i+1)+'/'+den+'</span>';
  scale.innerHTML=sh;
}
function render(){
  let total=+cTotal.value,num=+cNum.value,den=+cDen.value;
  if(num>den){num=den;cNum.value=den;}
  $('#oTotal').value=total;$('#oNum').value=num;$('#oDen').value=den;
  const fr=num/den,frTxt=num+'/'+den;
  const part=total*fr;
  const unit=total/fr;
  const leftFr=(den-num)+'/'+den,leftVal=total*(den-num)/den;
  let hint,expr,res;
  if(mode==='unit'){
    $('#lblTotal').firstChild.textContent='已知的部分量';
    buildRuler(den,'whole',den);
    [...ruler.children].forEach((s,i)=>{if(i<num){s.className='seg used';s.style.color='#fff';}});
    hint='反求单位 1：部分量 ÷ 分率';
    expr=total+' ÷ '+frTxt;
    $('#capOne').textContent='单位 1 ＝ '+fmt(unit);
    $('#capFr').textContent='已知 '+frTxt+' ＝ '+fmt(total);
    $('#stA').firstChild.textContent='已知部分量';$('#sA').textContent=fmt(total);
    $('#stB').firstChild.textContent='对应分率';$('#sB').textContent=frTxt;
    $('#stC').firstChild.textContent='单位 1（总量）';$('#sC').textContent=fmt(unit);
    res='已知的 <b>'+fmt(total)+'</b> 占单位 1 的 <b>'+frTxt+'</b>。把它还原成整条：单位 1 ＝ <b>'+fmt(total)+' ÷ '+frTxt+' ＝ '+fmt(unit)+'</b>。（每 1 段 '+fmt(unit/den)+'，共 '+den+' 段。）';
  }else{
    $('#lblTotal').firstChild.textContent='全长（单位 1 的实际值）';
    $('#capOne').textContent='单位 1 ＝ '+fmt(total);
    if(mode==='part'){
      buildRuler(den,'used',num);
      hint='求部分量：单位 1 × 分率';
      expr=total+' × '+frTxt;
      $('#capFr').textContent='取 '+frTxt;
      $('#stA').firstChild.textContent='单位 1';$('#sA').textContent=fmt(total);
      $('#stB').firstChild.textContent='分率';$('#sB').textContent=frTxt;
      $('#stC').firstChild.textContent='部分量';$('#sC').textContent=fmt(part);
      res='单位 1 是全长 <b>'+fmt(total)+'</b>，取其中 <b>'+frTxt+'</b>（'+num+' 段 / 共 '+den+' 段）：部分量 ＝ <b>'+fmt(total)+' × '+frTxt+' ＝ '+fmt(part)+'</b>。';
    }else{
      buildRuler(den,'used',num);
      [...ruler.children].forEach((s,i)=>{if(i>=num){s.className='seg left';s.style.color='#fff';}});
      hint='剩下多少：单位 1 ×（1 − 分率）';
      expr=total+' × (1 − '+frTxt+')';
      $('#capFr').textContent='用去 '+frTxt+' · 剩 '+leftFr;
      $('#stA').firstChild.textContent='单位 1';$('#sA').textContent=fmt(total);
      $('#stB').firstChild.textContent='剩下分率';$('#sB').textContent=leftFr;
      $('#stC').firstChild.textContent='剩下的量';$('#sC').textContent=fmt(leftVal);
      res='用去 <b>'+frTxt+'</b>，剩下分率 ＝ 1 − '+frTxt+' ＝ <b>'+leftFr+'</b>。剩下的量 ＝ <b>'+fmt(total)+' × '+leftFr+' ＝ '+fmt(leftVal)+'</b>。';
    }
  }
  $('#hint').textContent=hint;$('#expr').textContent=expr;$('#result').innerHTML=res;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render();});
[cTotal,cNum,cDen].forEach(el=>el.oninput=render);
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
$('#rand').onclick=()=>{
  const den=ri(2,10),num=ri(1,den-1);
  cDen.value=den;cNum.value=num;
  cTotal.value=(mode==='unit')?ri(1,12)*num:ri(1,12)*den;
  render();
};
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
