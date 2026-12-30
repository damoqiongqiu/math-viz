// @ts-nocheck
// 页面行为模块：从 boost/cuboid-surface-area.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];let mode='closed';const l=$('#rangeL'),w=$('#rangeW'),h=$('#rangeH');function render(){let L=+l.value,W=+w.value,H=+h.value;if(mode==='cube'){W=H=L;w.value=h.value=L}$('#outL').value=L;$('#outW').value=W;$('#outH').value=H;const lw=L*W,lh=L*H,wh=W*H,closed=2*(lw+lh+wh),area=mode==='closed'?closed:mode==='open'?closed-lw:6*L*L;$('#given').textContent=mode==='cube'?`棱长 ${L}`:`${L} × ${W} × ${H}`;$('#hint').textContent=mode==='closed'?'6 个面全部外露':mode==='open'?'去掉上方长×宽面':'6 个完全相同的正方形';$('#lw').textContent=lw;$('#lh').textContent=lh;$('#wh').textContent=wh;$('#cube').classList.toggle('open',mode==='open');$('#result').innerHTML=mode==='closed'?`2×（${lw}＋${lh}＋${wh}）＝<b>${area} 平方单位</b>。`:mode==='open'?`${closed}－${lw}＝<b>${area} 平方单位</b>。`:`6×${L}×${L}＝<b>${area} 平方单位</b>。`}
$$('.tab').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;$$('.tab').forEach(x=>x.classList.toggle('active',x===b));render()}));[l,w,h].forEach(e=>e.addEventListener('input',render));$('#randomBtn').addEventListener('click',()=>{l.value=2+Math.floor(Math.random()*9);w.value=2+Math.floor(Math.random()*8);h.value=2+Math.floor(Math.random()*7);render()});let solved=new Set();$$('.question').forEach((q,i)=>{const input=q.querySelector('input'),feed=q.querySelector('.feedback');q.querySelector('button').onclick=()=>{if(+input.value===+q.dataset.answer){q.classList.add('correct');feed.textContent='正确！面数和面积都算准了。';solved.add(i)}else{q.classList.remove('correct');feed.textContent='再检查需要计算哪些外露面。';solved.delete(i)}$('#score').textContent=solved.size;$('#scoreText').textContent=solved.size===3?'3 分到手：包装材料计算完成。':`还差 ${3-solved.size} 题。`}});$('#resetQuiz').onclick=()=>{location.reload()};render();

// <<<PAGE_BEHAVIOR_END>>>
}
