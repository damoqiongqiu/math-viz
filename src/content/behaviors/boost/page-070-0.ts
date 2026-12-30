// @ts-nocheck
// 页面行为模块：从 boost/cylinder-and-cone.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];let mode='cyl';const r=$('#r'),h=$('#h'),fmt=n=>+n.toFixed(2);function render(){const R=+r.value,H=+h.value,base=fmt(3.14*R*R),side=fmt(2*3.14*R*H),v=mode==='cyl'?fmt(base*H):mode==='surface'?fmt(2*base+side):fmt(base*H/3);$('#outR').value=R;$('#outH').value=H;$('#given').textContent=`r＝${R}，h＝${H}`;$('#base').textContent=base;$('#side').textContent=side;$('#value').textContent=v;$('#hint').textContent=mode==='cyl'?'底面积×高':mode==='surface'?'两个底面＋侧面':'底面积×高÷3';$('#solid').className=mode==='cone'?'cone':'cylinder';$('#result').innerHTML=mode==='cyl'?`${base}×${H}＝<b>${v}</b>`:mode==='surface'?`2×${base}＋${side}＝<b>${v}</b>`:`${base}×${H}÷3＝<b>${v}</b>`}$$('.tab').forEach(x=>x.onclick=()=>{mode=x.dataset.mode;$$('.tab').forEach(y=>y.classList.toggle('active',y===x));render()});[r,h].forEach(x=>x.oninput=render);$('#random').onclick=()=>{r.value=2+Math.floor(Math.random()*9);h.value=2+Math.floor(Math.random()*11);render()};let solved=new Set();$$('.question').forEach((q,i)=>q.querySelector('button').onclick=()=>{const input=q.querySelector('input'),f=q.querySelector('.feedback');if(Math.abs(+input.value-(+q.dataset.answer))<.001){q.classList.add('correct');f.textContent='正确！';solved.add(i)}else{q.classList.remove('correct');f.textContent='检查公式与 π＝3.14。';solved.delete(i)}$('#score').textContent=solved.size});$('#resetQuiz').onclick=()=>location.reload();render();

// <<<PAGE_BEHAVIOR_END>>>
}
