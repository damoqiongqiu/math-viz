// @ts-nocheck
// 页面行为模块：从 boost/parity-analysis.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>{const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):r.toFixed(2).replace(/0$/,'')};
const parity=n=>n%2===0?'偶':'奇';
let mode='one';
const cA=$('#cA'),cB=$('#cB'),cN=$('#cN'),field=$('#field');
// build a pairing grid for a count of dots; odd => last dot is a lone solo dot
function grid(count){
  const odd=count%2!==0;
  let h='<div class="grid">',i=0;
  while(i+1<count){h+=`<div class="pair ${odd?'oddpair':''}"><div class="dot"></div><div class="dot"></div></div>`;i+=2;}
  if(i<count){h+='<div class="pair solo"><div class="dot solo"></div></div>';}
  if(count===0)h+='<span style="color:var(--muted);font-weight:800;font-size:0.875rem">0 个点：一个不剩，是偶数</span>';
  h+='</div>';
  return h;
}
function setStat(sel,text,par){
  const el=$(sel);el.textContent=text;
  el.className=par==='奇'?'oddtag':(par==='偶'?'eventag':'');
}
function render(){
  const A=+cA.value,B=+cB.value,N=+cN.value;
  $('#oA').value=A;$('#oB').value=B;$('#oN').value=N;
  $('#ctlA').style.display=(mode==='series')?'none':'';
  $('#ctlB').style.display=(mode==='addsub')?'':'none';
  $('#ctlN').style.display=(mode==='series')?'':'none';
  let hint,expr,res,html='';

  if(mode==='one'){
    $('#txtA').textContent='数 a';
    html+=`<div class="grouplabel">数 a ＝ ${A}，两两配对</div>`+grid(A);
    const solo=A%2;
    hint='摆成小圆点，两两配对看落单';
    expr=`${A} → ${parity(A)}`;
    $('#st1').firstChild.textContent='这个数';
    setStat('#s1',`${A} · ${parity(A)}`,parity(A));
    $('#s2').textContent=solo+' 个';$('#s2').className='';
    setStat('#s3',parity(A)+'数',parity(A));
    res=solo===0
      ? `${A} 个点<b class="ev">全部两两配完</b>，一个不剩 → <b class="ev">偶数</b>。`
      : `${A} 个点配成 ${(A-1)/2} 对，还多出 <b>1 个落单</b> → <b>奇数</b>。`;
  }else if(mode==='addsub'){
    $('#txtA').textContent='数 a';
    const sum=A+B, dif=Math.abs(A-B);
    html+=`<div class="grouplabel">数 a ＝ ${A}（${parity(A)}）</div>`+grid(A);
    html+=`<div class="grouplabel">数 b ＝ ${B}（${parity(B)}）</div>`+grid(B);
    hint='两组点合并，看总落单是几个';
    expr=`${A} ＋ ${B} → ${parity(sum)}`;
    $('#st1').firstChild.textContent='a＋b';
    setStat('#s1',`${sum} · ${parity(sum)}`,parity(sum));
    $('#s2').textContent=(sum%2)+' 个';$('#s2').className='';
    setStat('#s3',`和${parity(sum)}·差${parity(dif)}`,parity(sum));
    const soloWord=(A%2&&B%2)?'两个落单点又凑成一对，一个不剩':(A%2||B%2)?'只有一个落单点':'两组都没有落单点';
    res=`${parity(A)}＋${parity(B)}：${soloWord} → 和 <b class="${parity(sum)==='偶'?'ev':''}">${A}＋${B}＝${sum}（${parity(sum)}）</b>。差 ${A}−${B}＝${dif} 与和同奇偶 → <b class="${parity(dif)==='偶'?'ev':''}">${parity(dif)}</b>。`;
  }else{ // series 1+2+...+N
    const nums=[];for(let k=1;k<=N;k++)nums.push(k);
    const odds=nums.filter(x=>x%2!==0).length;
    const total=nums.reduce((a,b)=>a+b,0);
    html+=`<div class="grouplabel">1＋2＋…＋${N}，每个数一格，红点=奇数</div><div class="grid" style="gap:6px">`;
    nums.forEach(x=>{
      const odd=x%2!==0;
      html+=`<div class="pair ${odd?'oddpair':''}" title="${x}"><div class="dot ${odd?'solo':''}"></div><span style="align-self:center;font-weight:900;font-size:0.875rem;color:var(--muted)">${x}</span></div>`;
    });
    html+='</div>';
    hint='一串数求和，只数其中的奇数个数';
    const sumPar=parity(total);
    expr=`${odds} 个奇数 → 和${odds%2===0?'偶':'奇'}`;
    $('#st1').firstChild.textContent='总和';
    setStat('#s1',`${total} · ${sumPar}`,sumPar);
    $('#s2').textContent=odds+' 个奇数';$('#s2').className='';
    setStat('#s3','和'+sumPar,sumPar);
    res=`1 到 ${N} 里有 <b>${odds} 个奇数</b>。奇数的个数是<b>${odds%2===0?'偶数':'奇数'}</b>，所以 1＋2＋…＋${N}＝<b class="${sumPar==='偶'?'ev':''}">${total}</b>，是<b class="${sumPar==='偶'?'ev':''}">${sumPar}数</b>。`;
  }

  field.innerHTML=html;
  $('#hint').textContent=hint;$('#expr').textContent=expr;$('#result').innerHTML=res;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render();});
[cA,cB,cN].forEach(el=>el.oninput=render);
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
$('#rand').onclick=()=>{
  if(mode==='series'){cN.value=ri(2,9);}
  else{cA.value=ri(0,20);if(mode==='addsub')cB.value=ri(0,20);}
  render();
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
