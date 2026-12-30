// @ts-nocheck
// 页面行为模块：从 boost/sum-multiple-problems.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>{const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):r.toFixed(2).replace(/0$/,'')};
let mode='two';
const cSum=$('#cSum'),cK=$('#cK'),cK2=$('#cK2'),field=$('#field');
function blocks(cls,count,unit,cap){
  let h='<div class="stack">';
  for(let i=0;i<count;i++)h+=`<div class="blk ${cls}">${fmt(unit)}</div>`;
  h+='</div>';
  if(cap)h+=`<div class="brace">${cap}</div>`;
  return h;
}
function frow(label,inner){return `<div class="frow"><span>${label}</span><div>${inner}</div></div>`;}
function render(){
  let SUM=+cSum.value,K=+cK.value,K2=+cK2.value;
  $('#oSum').value=SUM;$('#oK').value=K;$('#oK2').value=K2;
  let hint,expr,res,parts,unit,html='';
  if(mode==='three'){
    $('#ctlK2').style.display='';$('#lblK').firstChild.textContent='乙是甲的几倍';
    parts=1+K+K2;unit=SUM/parts;
    hint='三量：总份＝1＋各倍数';
    expr=`${SUM} ÷ (1＋${K}＋${K2})`;
    html+=frow('甲(小)',blocks('a',1,unit));
    html+=frow('乙',blocks('c',K,unit));
    html+=frow('丙',blocks('b',K2,unit));
    $('#st2').firstChild.textContent='丙(最大)';
    const bing=unit*K2;
    $('#s2').textContent=fmt(bing);
    res=`总份数 1＋${K}＋${K2}＝<b>${parts}</b> 份，甲＝<b>${SUM}÷${parts}＝${fmt(unit)}</b>，乙＝${fmt(unit*K)}，丙＝<b>${fmt(unit)}×${K2}＝${fmt(bing)}</b>。`;
  }else{
    $('#ctlK2').style.display='none';$('#lblK').firstChild.textContent='大数是小数的几倍';
    parts=K+1;unit=SUM/parts;
    const big=unit*K;
    $('#st2').firstChild.textContent='大数';$('#s2').textContent=fmt(big);
    html+=frow('小数',blocks('a',1,unit,'1 份'));
    html+=frow('大数',blocks('b',K,unit,K+' 份'));
    if(mode==='two'){
      hint='求两数：总和 ÷ 总份数＝1 份';
      expr=`${SUM} ÷ (${K}＋1)`;
      res=`共 <b>${K}＋1＝${parts}</b> 份。小数＝<b>${SUM}÷${parts}＝${fmt(unit)}</b>，大数＝<b>${fmt(unit)}×${K}＝${fmt(big)}</b>。验算 ${fmt(unit)}＋${fmt(big)}＝${SUM}。`;
    }else{
      hint='先求大数：大数＝一份×倍数';
      expr=`${SUM}÷(${K}＋1)×${K}`;
      res=`先算 1 份 <b>${SUM}÷${parts}＝${fmt(unit)}</b>，大数是 ${K} 份：<b>${fmt(unit)}×${K}＝${fmt(big)}</b>。`;
    }
  }
  field.innerHTML=html;
  $('#s1').textContent=fmt(unit);$('#s3').textContent=parts+' 份';
  $('#hint').textContent=hint;$('#expr').textContent=expr;$('#result').innerHTML=res;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render()});
[cSum,cK,cK2].forEach(el=>el.oninput=render);
const ri=(a,b,s=1)=>{const n=Math.floor((b-a)/s)+1;return a+s*Math.floor(Math.random()*n)};
$('#rand').onclick=()=>{const K=ri(2,8,1);const parts=(mode==='three')?(1+K+ri(1,6,1)):(K+1);const unit=ri(2,15,1);cK.value=K;cSum.value=unit*parts;render()};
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
