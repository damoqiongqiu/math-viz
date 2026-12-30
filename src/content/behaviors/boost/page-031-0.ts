// @ts-nocheck
// 页面行为模块：从 boost/chickens-and-rabbits.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];let mode='assume';const c=$('#c'),r=$('#r');function render(){const C=+c.value,R=+r.value,H=C+R,L=C*2+R*4;$('#oc').value=C;$('#or').value=R;$('#heads').textContent=H;$('#legs').textContent=L;$('#given').textContent=`${H} 头，${L} 腿`;$('#animals').innerHTML=Array.from({length:C},()=>'<i class="creature">🐔</i>').join('')+Array.from({length:R},()=>'<i class="creature rabbit">🐇</i>').join('');if(mode==='assume'){$('#hint').textContent='先把所有动物看成鸡';$('#value').textContent=`兔 ${R}`;$('#result').innerHTML=`（${L}－${H}×2）÷2＝<b>${R} 只兔</b>`}else if(mode==='lift'){$('#hint').textContent='每只动物先抬起两条腿';$('#value').textContent=`兔 ${R}`;$('#result').innerHTML=`剩余 ${L-H*2} 条腿，÷2＝<b>${R} 只兔</b>`}else{$('#hint').textContent='总头数减去兔数';$('#value').textContent=`鸡 ${C}`;$('#result').innerHTML=`${H}－${R}＝<b>${C} 只鸡</b>`}$$('.tab').forEach(x=>x.classList.toggle('active',x.dataset.mode===mode))}$$('.tab').forEach(x=>x.onclick=()=>{mode=x.dataset.mode;render()});[c,r].forEach(x=>x.oninput=render);$('#random').onclick=()=>{c.value=1+Math.floor(Math.random()*12);r.value=1+Math.floor(Math.random()*12);render()};let solved=new Set();$$('.question').forEach((q,i)=>q.querySelector('button').onclick=()=>{const input=q.querySelector('input'),f=q.querySelector('.feedback');if(+input.value===+q.dataset.answer){q.classList.add('correct');f.textContent='正确！';solved.add(i)}else{q.classList.remove('correct');f.textContent='检查假设腿数和每只差 2 条。';solved.delete(i)}$('#score').textContent=solved.size});$('#resetQuiz').onclick=()=>location.reload();render();

// <<<PAGE_BEHAVIOR_END>>>
}
