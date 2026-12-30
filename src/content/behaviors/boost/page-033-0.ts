// @ts-nocheck
// 页面行为模块：从 boost/assumption-method.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const state={mode:'chicken',a:6,b:4,c:10};
const els={a:$('#rangeA'),b:$('#rangeB'),c:$('#rangeC'),oa:$('#outA'),ob:$('#outB'),oc:$('#outC')};
function tokenHTML(total,changed){return Array.from({length:total},(_,i)=>`<i class="token${i>=total-changed?' changed':''}">${i>=total-changed?'换':'基'}</i>`).join('')}
function render(){state.a=+els.a.value;state.b=+els.b.value;state.c=+els.c.value;els.oa.value=state.a;els.ob.value=state.b;els.oc.value=state.c;const total=state.a+state.b;let base,diff,unit,changed,given,assume,correct,result,hint,suffix;
 if(state.mode==='chicken'){base=total*2;diff=state.b*2;unit=2;changed=state.b;given=`${total} 只，共 ${state.a*2+state.b*4} 条腿`;assume=`${total} 只全是鸡`;correct=`把 ${changed} 只鸡换成兔`;result=`需要替换：${diff} ÷ ${unit} = <b>${changed}</b>，所以有 ${changed} 只兔。`;hint='先把所有动物都看成鸡';suffix='条腿'}
 else if(state.mode==='rabbit'){base=total*4;diff=state.a*2;unit=2;changed=state.a;given=`${total} 只，共 ${state.a*2+state.b*4} 条腿`;assume=`${total} 只全是兔`;correct=`把 ${changed} 只兔换成鸡`;result=`需要替换：${diff} ÷ ${unit} = <b>${changed}</b>，所以有 ${changed} 只鸡。`;hint='先把所有动物都看成兔';suffix='条腿'}
 else{const child=6,adult=state.c;base=total*child;diff=state.a*(adult-child);unit=adult-child;changed=state.a;given=`${total} 张票，共 ${state.a*adult+state.b*child} 元`;assume=`${total} 张全是儿童票`;correct=`把 ${changed} 张换成成人票`;result=`需要替换：${diff} ÷ ${unit} = <b>${changed}</b>，所以有 ${changed} 张成人票。`;hint='先把所有票都看成儿童票';suffix='元'}
 $('#modeHint').textContent=hint;$('#given').textContent=given;$('#assumeTitle').textContent=assume;$('#correctTitle').textContent=correct;$('#baseValue').textContent=`${base} ${suffix}`;$('#diffValue').textContent=`${diff} ${suffix}`;$('#unitValue').textContent=`${unit} ${suffix}`;$('#resultLine').innerHTML=result;$('#beforeTokens').innerHTML=tokenHTML(total,0);$('#afterTokens').innerHTML=tokenHTML(total,changed);
}
function setMode(mode){state.mode=mode;$$('.tab').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));const ticket=mode==='ticket';$('.ticket-only').hidden=!ticket;$('#labelA').textContent=ticket?'成人票张数':'鸡的只数';$('#labelB').textContent=ticket?'儿童票张数':'兔的只数';render()}
$$('.tab').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));Object.values(els).forEach(e=>e.addEventListener('input',render));$('#randomBtn').addEventListener('click',()=>{els.a.value=1+Math.floor(Math.random()*9);els.b.value=1+Math.floor(Math.random()*9);els.c.value=8+Math.floor(Math.random()*9);render()});
let solved=new Set();$$('.question').forEach((q,i)=>{const input=q.querySelector('input'),btn=q.querySelector('button'),feedback=q.querySelector('.feedback');btn.addEventListener('click',()=>{if(input.value.trim()===''){feedback.textContent='先写下你的答案。';return}if(+input.value===+q.dataset.answer){q.classList.add('correct');feedback.textContent='正确！你找到了“总差 ÷ 单个差”。';solved.add(i)}else{q.classList.remove('correct');feedback.textContent='再检查：假设总量是多少？实际与它相差多少？';solved.delete(i)}$('#score').textContent=solved.size;$('#scoreText').textContent=solved.size===3?'3 分到手：你已经会用假设建立基准并按差修正。':`还差 ${3-solved.size} 题，继续追踪每一个差额。`})});
$('#resetQuiz').addEventListener('click',()=>{$$('.question').forEach(q=>{q.classList.remove('correct');q.querySelector('input').value='';q.querySelector('.feedback').textContent='重新读题：先选一种对象作为假设基准。'});solved.clear();$('#score').textContent='0';$('#scoreText').textContent='每看见一个差额，就问：它由多少个“单个差”组成？'});render();

// <<<PAGE_BEHAVIOR_END>>>
}
