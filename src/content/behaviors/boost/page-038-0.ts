// @ts-nocheck
// 页面行为模块：从 boost/boat-and-river-problems.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>{const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):r.toFixed(2).replace(/0$/,'')};
let mode='down';
const cB=$('#cB'),cW=$('#cW'),cT=$('#cT');
const boat=$('#boat'),floDir=$('#floDir'),stripes=$$('.flowstripe');
function setFlowSpeed(sp){const d=Math.max(.8,4-sp*0.28);stripes.forEach(s=>s.style.setProperty('--fd',d+'s'));}
function render(){
  const B=+cB.value,W=+cW.value,T=+cT.value;
  $('#oB').value=B;$('#oW').value=W;$('#oT').value=T;
  $('#s2').textContent=W+' 千米/时';
  let hint,expr,res,spd,dist;
  boat.classList.remove('rev');
  if(mode==='down'){
    $('#lblT').firstChild.textContent='航行时间（时）';cT.min=1;cT.max=10;cT.step=1;
    spd=B+W;dist=spd*T;
    hint='顺水：船速＋水速';
    expr=`(${B}＋${W})×${T}`;
    $('#st1').firstChild.textContent='顺水速度';$('#s1').textContent=spd+' 千米/时';
    $('#st3').firstChild.textContent='这段路程';$('#s3').textContent=fmt(dist)+' 千米';
    res=`水流帮着推，顺水速度 <b>${B}＋${W}＝${spd}</b> 千米/时。航行 ${T} 时，走了 <b>${spd}×${T}＝${fmt(dist)}</b> 千米。`;
    floDir.textContent='水流 ▶';boat.style.left='6%';setFlowSpeed(spd);
    setTimeout(()=>boat.style.left='80%',60);
  }else if(mode==='up'){
    $('#lblT').firstChild.textContent='航行时间（时）';cT.min=1;cT.max=10;cT.step=1;
    spd=B-W;dist=Math.max(0,spd)*T;
    hint='逆水：船速−水速';
    expr=`(${B}−${W})×${T}`;
    $('#st1').firstChild.textContent='逆水速度';$('#s1').textContent=spd+' 千米/时';
    $('#st3').firstChild.textContent='这段路程';$('#s3').textContent=fmt(dist)+' 千米';
    if(spd>0)res=`水流往回拖，逆水速度 <b>${B}−${W}＝${spd}</b> 千米/时。航行 ${T} 时，走了 <b>${spd}×${T}＝${fmt(dist)}</b> 千米。`;
    else res=`水速不小于船速，船顶不过水流，逆水走不动。`;
    floDir.textContent='◀ 船逆行 · 水流▶';boat.classList.add('rev');boat.style.left='80%';setFlowSpeed(W);
    setTimeout(()=>boat.style.left=(spd>0?'8%':'70%'),60);
  }else{
    $('#lblT').firstChild.textContent='（往返模式此项不用）';cT.min=1;cT.max=10;cT.step=1;
    const down=B+W,up=B-W;
    hint='往返：顺逆两速，还原船速与水速';
    expr=`船速＝(${down}＋${Math.max(0,up)})÷2`;
    $('#st1').firstChild.textContent='顺水 / 逆水';$('#s1').textContent=down+' / '+Math.max(0,up);
    $('#st3').firstChild.textContent='还原船速';$('#s3').textContent=B+' 千米/时';
    res=`顺水 <b>${down}</b>、逆水 <b>${Math.max(0,up)}</b> 千米/时。船速＝(${down}＋${Math.max(0,up)})÷2＝<b>${fmt((down+Math.max(0,up))/2)}</b>，水速＝(${down}−${Math.max(0,up)})÷2＝<b>${fmt((down-Math.max(0,up))/2)}</b>。`;
    floDir.textContent='◀ 往 · 返 ▶';boat.style.left='6%';setFlowSpeed(W);
    setTimeout(()=>boat.style.left='80%',60);
  }
  $('#hint').textContent=hint;$('#expr').textContent=expr;$('#result').innerHTML=res;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render()});
[cB,cW,cT].forEach(el=>el.oninput=render);
const ri=(a,b,s=1)=>{const n=Math.floor((b-a)/s)+1;return a+s*Math.floor(Math.random()*n)};
$('#rand').onclick=()=>{cB.value=ri(4,30,1);cW.value=ri(0,Math.min(12,+cB.value-1),1);cT.value=ri(1,10,1);render()};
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
// hero idle
let hs=0;setInterval(()=>{hs=(hs+1)%2;$('#hBoat').style.left=hs?'78%':'8%';},2200);

// <<<PAGE_BEHAVIOR_END>>>
}
