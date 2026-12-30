// @ts-nocheck
// 页面行为模块：从 boost/circumference-and-arc-length.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];let mode='radius';const r=$('#rangeR'),a=$('#rangeA');const fmt=n=>+n.toFixed(2);function render(){const R=+r.value,A=+a.value,D=mode==='diameter'?R:R*2,rad=mode==='diameter'?R/2:R,C=fmt(3.14*D),arc=fmt(C*A/360),value=mode==='arc'?arc:C;$('#outR').value=R;$('#outA').value=`${A}°`;$('#labelR').textContent=mode==='diameter'?'直径 d':'半径 r';$('#given').textContent=mode==='diameter'?`d＝${R}`:mode==='arc'?`r＝${R}，圆心角 ${A}°`:`r＝${R}`;$('#hint').textContent=mode==='radius'?'半径先乘 2 得直径':mode==='diameter'?'周长＝π×直径':'按圆心角比例截取圆周';$('#rVal').textContent=rad;$('#dVal').textContent=D;$('#cVal').textContent=C;$('#result').innerHTML=mode==='radius'?`2×3.14×${R}＝<b>${value}</b>。`:mode==='diameter'?`3.14×${R}＝<b>${value}</b>。`:`${C}×${A}÷360＝<b>${value}</b>。`;const circ=2*Math.PI*115;$('#arc').style.strokeDasharray=`${mode==='arc'?circ*A/360:circ} ${circ}`}
$$('.tab').forEach(x=>x.onclick=()=>{mode=x.dataset.mode;$$('.tab').forEach(y=>y.classList.toggle('active',y===x));render()});[r,a].forEach(x=>x.oninput=render);$('#randomBtn').onclick=()=>{r.value=2+Math.floor(Math.random()*11);a.value=(1+Math.floor(Math.random()*11))*30;render()};let solved=new Set();$$('.question').forEach((q,i)=>{const input=q.querySelector('input'),feed=q.querySelector('.feedback');q.querySelector('button').onclick=()=>{if(Math.abs(+input.value-(+q.dataset.answer))<.001){q.classList.add('correct');feed.textContent='正确！圆周比例计算准确。';solved.add(i)}else{q.classList.remove('correct');feed.textContent='再确认求的是整圆周长还是部分弧长。';solved.delete(i)}$('#score').textContent=solved.size;$('#scoreText').textContent=solved.size===3?'3 分到手：圆周里程全部算准。':`还差 ${3-solved.size} 题。`}});$('#resetQuiz').onclick=()=>location.reload();render();

// <<<PAGE_BEHAVIOR_END>>>
}
