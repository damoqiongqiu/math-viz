// @ts-nocheck
// 页面行为模块：从 boost/reverse-problems.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const state={mode:'two',start:5,p:3,q:4};const es={start:$('#rangeStart'),p:$('#rangeP'),q:$('#rangeQ'),os:$('#outStart'),op:$('#outP'),oq:$('#outQ')};
function node(value,label){return `<div class="node"><div><small>${label}</small><b>${value}</b></div></div>`}function op(label){return `<div class="op">${label}</div>`}
function render(){state.start=+es.start.value;state.p=+es.p.value;state.q=+es.q.value;if(state.mode==='divide'){state.start=Math.ceil(state.start/state.p)*state.p;es.start.value=state.start}es.os.value=state.start;es.op.value=state.p;es.oq.value=state.q;let forward,reverse,end,text;
 if(state.mode==='two'){const mid=state.start*state.p;end=mid+state.q;forward=node(state.start,'开始')+op(`× ${state.p}`)+node(mid,'第一步')+op(`+ ${state.q}`)+node(end,'结果');reverse=node(end,'结果')+op(`− ${state.q}`)+node(mid,'撤销加法')+op(`÷ ${state.p}`)+node(state.start,'还原');text=`${end} − ${state.q} = ${mid}，${mid} ÷ ${state.p} = <b>${state.start}</b>，还原成功。`}
 else if(state.mode==='three'){const mid1=state.start+state.q,mid2=mid1*state.p;end=mid2-state.p;forward=node(state.start,'开始')+op(`+ ${state.q}`)+node(mid1,'第一步')+op(`× ${state.p}`)+node(mid2,'第二步')+op(`− ${state.p}`)+node(end,'结果');reverse=node(end,'结果')+op(`+ ${state.p}`)+node(mid2,'撤销减法')+op(`÷ ${state.p}`)+node(mid1,'撤销乘法')+op(`− ${state.q}`)+node(state.start,'还原');text=`${end} + ${state.p} = ${mid2}，再 ÷ ${state.p}，最后 − ${state.q}，还原为 <b>${state.start}</b>。`}
 else{const mid=state.start/state.p;end=mid+state.q;forward=node(state.start,'开始')+op(`÷ ${state.p}`)+node(mid,'第一步')+op(`+ ${state.q}`)+node(end,'结果');reverse=node(end,'结果')+op(`− ${state.q}`)+node(mid,'撤销加法')+op(`× ${state.p}`)+node(state.start,'还原');text=`${end} − ${state.q} = ${mid}，${mid} × ${state.p} = <b>${state.start}</b>，还原成功。`}
 $('#forwardNodes').innerHTML=forward;$('#reverseNodes').innerHTML=reverse;$('#finalValue').textContent=end;$('#conclusion').innerHTML=text;
}
function setMode(mode){state.mode=mode;$$('.tab').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));$('#labelP').textContent=mode==='divide'?'除数':'乘数';$('#labelQ').textContent=mode==='three'?'先加':'再加';render()}
$$('.tab').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));Object.values(es).forEach(e=>e.addEventListener('input',render));$('#randomBtn').addEventListener('click',()=>{es.p.value=2+Math.floor(Math.random()*5);es.q.value=1+Math.floor(Math.random()*12);let s=2+Math.floor(Math.random()*17);if(state.mode==='divide')s=Math.max(+es.p.value,Math.ceil(s/(+es.p.value))*(+es.p.value));es.start.value=Math.min(18,s);render()});
let solved=new Set();$$('.question').forEach((q,i)=>{const input=q.querySelector('input'),feedback=q.querySelector('.feedback');q.querySelector('button').addEventListener('click',()=>{if(input.value.trim()===''){feedback.textContent='先写下还原后的原数。';return}if(+input.value===+q.dataset.answer){q.classList.add('correct');feedback.textContent='正确！倒序和逆运算都用对了。';solved.add(i)}else{q.classList.remove('correct');feedback.textContent='再看一次：最后做了什么？先把那一步撤销。';solved.delete(i)}$('#score').textContent=solved.size;$('#scoreText').textContent=solved.size===3?'3 分到手：你已经能让运算过程准确倒放。':`还差 ${3-solved.size} 题，坚持从最后一步开始。`})});
$('#resetQuiz').addEventListener('click',()=>{$$('.question').forEach(q=>{q.classList.remove('correct');q.querySelector('input').value='';q.querySelector('.feedback').textContent='重新画一条从结果出发的倒推箭头。'});solved.clear();$('#score').textContent='0';$('#scoreText').textContent='记住：最后发生的，最先撤销。'});render();

// <<<PAGE_BEHAVIOR_END>>>
}
