// @ts-nocheck
// 页面行为模块：从 boost/addition-and-multiplication-principles.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>{const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):r.toFixed(2).replace(/0$/,'')};
let mode='grid';
const cM=$('#cM'),cN=$('#cN'),canvas=$('#canvas');

function buildGrid(m,n){
  let h='<div class="grid-wrap"><table class="mgrid"><tr><td class="corner"></td>';
  for(let j=0;j<n;j++)h+=`<td><div class="chip top">裤${j+1}</div></td>`;
  h+='</tr>';
  for(let i=0;i<m;i++){
    h+=`<tr><td><div class="chip side">衣${i+1}</div></td>`;
    for(let j=0;j<n;j++)h+=`<td><div class="cell">${i+1}·${j+1}</div></td>`;
    h+='</tr>';
  }
  h+='</table></div>';
  return h;
}
function buildTree(m,n){
  const W=560,rowH=Math.max(28,Math.min(54,300/(m*n))),leaves=m*n;
  const H=Math.max(160,leaves*rowH),xStart=40,xA=210,xLeaf=W-30;
  let edges='',nodes='';
  nodes+=`<circle class="tnode start" cx="${xStart}" cy="${H/2}" r="15" style="fill:#33556f;stroke:#2b475e"/><text class="tlabel" x="${xStart}" y="${H/2+4}" text-anchor="middle" style="fill:#ffffff">A</text>`;
  const bandH=H/m,pad=(H-leaves*rowH)/2;
  let leafIdx=0;
  for(let i=0;i<m;i++){
    const yA=bandH*i+bandH/2;
    edges+=`<path class="tedge hot" d="M${xStart+15} ${H/2} C ${(xStart+xA)/2} ${H/2}, ${(xStart+xA)/2} ${yA}, ${xA-13} ${yA}"/>`;
    nodes+=`<circle class="tnode a" cx="${xA}" cy="${yA}" r="13"/><text class="tlabel" x="${xA}" y="${yA+4}" text-anchor="middle" style="fill:#2a2620">B${i+1}</text>`;
    for(let j=0;j<n;j++){
      const yL=rowH*leafIdx+rowH/2+pad;
      edges+=`<path class="tedge" d="M${xA+13} ${yA} C ${(xA+xLeaf)/2} ${yA}, ${(xA+xLeaf)/2} ${yL}, ${xLeaf-16} ${yL}"/>`;
      nodes+=`<circle class="tnode leaf" cx="${xLeaf}" cy="${yL}" r="9"/><text class="tlabel" x="${xLeaf}" y="${yL+3}" text-anchor="middle" style="fill:#2a2620;font-size:11px">${i+1}·${j+1}</text>`;
      leafIdx++;
    }
  }
  return `<div class="treebox"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${edges}${nodes}</svg></div>`;
}
function buildAdd(a,b){
  const chips=(pre,k)=>{let s='';for(let i=0;i<k;i++)s+=`<div class="opt">${pre}${i+1}</div>`;return s;};
  return `<div class="groups">
    <div class="group g1"><h4>第一类 · 汽车（${a} 种）</h4><div class="opts">${chips('车',a)}</div></div>
    <div class="plusglyph">＋</div>
    <div class="group g2"><h4>第二类 · 火车（${b} 种）</h4><div class="opts">${chips('火',b)}</div></div>
  </div>`;
}

function render(){
  const M=+cM.value,N=+cN.value;
  $('#oM').value=M;$('#oN').value=N;
  const lblM=$('#lblM').firstChild,lblN=$('#lblN').firstChild;
  let hint,expr,res,total;
  if(mode==='grid'){
    lblM.textContent='上衣件数 m';lblN.textContent='裤子条数 n';
    total=M*N;
    hint='分步：每一格是一种完整搭配';
    expr=`${M} × ${N}`;
    canvas.innerHTML=buildGrid(M,N);
    $('#st1').firstChild.textContent='上衣';$('#st2').firstChild.textContent='裤子';$('#st3').firstChild.textContent='搭配总数';
    res=`先选上衣有 <b>${M}</b> 种，再选裤子有 <b>${N}</b> 种。要两步都做完，分步相乘：<b>${M}×${N}＝${total}</b> 种搭配。网格里正好 ${M} 行 ${N} 列共 ${total} 格。`;
  }else if(mode==='route'){
    lblM.textContent='第一步方法数 m';lblN.textContent='第二步方法数 n';
    total=M*N;
    hint='分步：每一条完整路径是一种走法';
    expr=`${M} × ${N}`;
    canvas.innerHTML=buildTree(M,N);
    $('#st1').firstChild.textContent='第一步';$('#st2').firstChild.textContent='第二步';$('#st3').firstChild.textContent='路径总数';
    res=`第一步（A→B）有 <b>${M}</b> 条，接着第二步（B→C）每条又有 <b>${N}</b> 条。要连着走完两步，分步相乘：<b>${M}×${N}＝${total}</b> 条完整路径。`;
  }else{
    lblM.textContent='第一类的数量 a';lblN.textContent='第二类的数量 b';
    total=M+N;
    hint='分类：任选一类就完成，方法数相加';
    expr=`${M} ＋ ${N}`;
    canvas.innerHTML=buildAdd(M,N);
    $('#st1').firstChild.textContent='第一类';$('#st2').firstChild.textContent='第二类';$('#st3').firstChild.textContent='选择总数';
    res=`坐汽车有 <b>${M}</b> 种，坐火车有 <b>${N}</b> 种。一趟只需选一样，分类相加：<b>${M}＋${N}＝${total}</b> 种选择。注意这里不相乘，因为不是每类都要坐。`;
  }
  $('#s1').textContent=M;$('#s2').textContent=N;$('#s3').textContent=fmt(total);
  $('#hint').textContent=hint;$('#expr').textContent=expr;$('#result').innerHTML=res;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render();});
[cM,cN].forEach(el=>el.oninput=render);
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
$('#rand').onclick=()=>{cM.value=ri(1,6);cN.value=ri(1,6);render();};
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
