// @ts-nocheck
// 页面行为模块：从 boost/train-crossing-bridge.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>{const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):r.toFixed(2).replace(/0$/,'')};
let mode='pole';
const cT=$('#cT'),cB=$('#cB'),cV=$('#cV'),cV2=$('#cV2');
const trainA=$('#trainA'),trainB=$('#trainB'),bridge=$('#bridge'),bnote=$('#bnote'),pole=$('#pole'),measure=$('#measure'),mlabel=$('#mlabel');
const piers=$$('.bpier');
function setMeasure(leftPct,widthPct){measure.style.left=leftPct+'%';measure.style.width=widthPct+'%';mlabel.style.left=(leftPct+widthPct/2)+'%';}
function render(){
  const T=+cT.value,B=+cB.value,V=+cV.value,V2=+cV2.value;
  $('#oT').value=T;$('#oB').value=B;$('#oV').value=V;$('#oV2').value=V2;
  let hint,expr,total,speed,time,res;
  // reset visibility
  pole.style.display='none';bridge.style.display='';bnote.style.display='none';piers.forEach(p=>p.style.display='');trainB.style.display='none';
  $('#ctlB').style.display='';$('#ctlV2').style.display='none';$('#stat2').firstChild.textContent='速度';
  if(mode==='pole'){
    pole.style.display='';bridge.style.display='none';bnote.style.display='none';piers.forEach(p=>p.style.display='none');
    $('#ctlB').style.display='none';$('#lblV').firstChild.textContent='车速（米/秒）';
    total=T;speed=V;time=total/speed;
    hint='通过电线杆：只走车长';
    expr=`${T} ÷ ${V}`;
    res=`过电线杆是“过一个点”，车头到车尾只走 <b>车长 ${T}</b> 米，用 <b>${T}÷${V}＝${fmt(time)}</b> 秒。`;
    trainA.style.left='4%';setMeasure(4,Math.min(58,T/8));mlabel.textContent='车长';
  }else if(mode==='bridge'){
    bnote.style.display='';bnote.textContent='桥梁 '+B+' 米';
    $('#lblB').firstChild.textContent='桥长（米）';$('#lblV').firstChild.textContent='车速（米/秒）';
    total=T+B;speed=V;time=total/speed;
    hint='完全过桥：桥长＋车长';
    expr=`(${B}＋${T}) ÷ ${V}`;
    res=`完全过桥＝<b>桥长 ${B} ＋ 车长 ${T} ＝ ${total}</b> 米，用 <b>${total}÷${V}＝${fmt(time)}</b> 秒。少加车长就会算短。`;
    trainA.style.left='4%';setMeasure(4,Math.min(66,total/22));mlabel.textContent='桥长＋车长';
  }else{ // cross
    bridge.style.display='none';bnote.style.display='none';piers.forEach(p=>p.style.display='none');
    trainB.style.display='';
    $('#ctlB').style.display='';$('#lblB').firstChild.textContent='乙车长（米）';
    $('#lblV').firstChild.textContent='甲车速度（米/秒）';$('#ctlV2').style.display='';
    $('#stat2').firstChild.textContent='速度和';
    const TA=T,TB=B,sum=V+V2;
    total=TA+TB;speed=sum;time=total/speed;
    hint='相向错车：两车长之和 ÷ 速度和';
    expr=`(${TA}＋${TB}) ÷ (${V}＋${V2})`;
    res=`错车走过的是 <b>甲 ${TA} ＋ 乙 ${TB} ＝ ${total}</b> 米，靠近速度是 <b>${V}＋${V2}＝${sum}</b> 米/秒，用 <b>${fmt(time)}</b> 秒完全错开。`;
    trainA.style.left='4%';trainB.style.left='62%';setMeasure(4,Math.min(64,total/20));mlabel.textContent='甲长＋乙长';
  }
  $('#hint').textContent=hint;$('#expr').textContent=expr;
  $('#s1').textContent=total+' 米';
  $('#s2').textContent=speed+' 米/秒';
  $('#s3').textContent=fmt(time)+' 秒';
  $('#result').innerHTML=res;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render()});
[cT,cB,cV,cV2].forEach(el=>el.oninput=render);
const ri=(a,b,s=1)=>{const n=Math.floor((b-a)/s)+1;return a+s*Math.floor(Math.random()*n)};
$('#rand').onclick=()=>{cT.value=ri(50,400,10);cB.value=ri(0,1200,20);cV.value=ri(5,60,1);cV2.value=ri(5,60,1);render()};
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
// hero idle animation: train drives across bridge
const hTrain=$('#hTrain');let hs=0;setInterval(()=>{hs=(hs+1)%2;hTrain.style.left=hs?'110%':'-16%';},2600);

// <<<PAGE_BEHAVIOR_END>>>
}
