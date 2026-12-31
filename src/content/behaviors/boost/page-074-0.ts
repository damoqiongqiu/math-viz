// @ts-nocheck
// 页面行为模块：从 boost/periodicity-problems.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>{const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):r.toFixed(2).replace(/0$/,'')};
const COLORS=['#ff6b8a','#2bb3a3','#5b8def','#f6b93b','#8b4fd6','#e07b39','#3fb56d'];
const LABELS=['一','二','三','四','五','六','日'];
let mode='locate';
const cT=$('#cT'),cN=$('#cN'),strip=$('#strip');
function pos(N,T){let r=N%T;if(r===0)r=T;return r;} // 1..T
function drawStrip(N,T){
  const total=Math.min(N,12);
  const W=640,pad=34,gap=total>1?(W-pad*2)/(total-1):0;
  const cy=64,R=20;
  let h='';
  h+='<path d="M '+pad+' '+cy+' L '+(W-pad)+' '+cy+'" stroke="#e9dff5" stroke-width="3" fill="none"/>';
  for(let i=1;i<=total;i++){
    const realIdx=(N>12)?(N-12+i):i; // 尾窗：让第 N 个成为最后一盏
    const cx=total===1?W/2:pad+(i-1)*gap;
    const col=COLORS[(realIdx-1)%T];
    const isN=realIdx===N;
    h+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(isN?R+4:R)+'" fill="'+col+'" '+(isN?'stroke="#f6b93b" stroke-width="4"':'opacity="0.9"')+'/>';
    h+='<text x="'+cx+'" y="'+(cy+4)+'" text-anchor="middle" font-family="Consolas,monospace" font-weight="700" font-size="12" fill="#fff">'+realIdx+'</text>';
    const gp=pos(realIdx,T);
    h+='<text x="'+cx+'" y="'+(cy+R+22)+'" text-anchor="middle" font-family="Consolas,monospace" font-weight="700" font-size="12" class="pos-label'+(isN?' now':'')+'">'+gp+'</text>';
  }
  if(N>12){
    h+='<text x="'+pad+'" y="24" font-family="Consolas,monospace" font-size="12" class="pos-note">…前面还有 '+(N-12)+' 个，规律相同</text>';
  }
  h+='<text x="'+(W-pad)+'" y="'+(cy+R+42)+'" text-anchor="end" font-family="Consolas,monospace" font-size="11" class="pos-note">↑ 数字＝这组里第几个</text>';
  strip.innerHTML=h;
}
function render(){
  let T=+cT.value,N=+cN.value;
  $('#oT').value=T;$('#oN').value=N;
  const q=Math.floor(N/T),r=pos(N,T),rawR=N%T;
  drawStrip(N,T);
  let hint,expr,res;
  if(mode==='locate'){
    hint='定位：N÷T 的余数就是这组里的第几个';
    expr=N+' ÷ '+T;
    res='第 <b>'+N+'</b> 个：算 <b>'+N+'÷'+T+'＝'+q+' 余 '+rawR+'</b>。'+(rawR===0?'余 0，说明正好走满整圈，停在这组的<b>最后一个（第 '+T+' 个）</b>。':'余数 <b>'+rawR+'</b>，所以它是这一组里的<b>第 '+r+' 个</b>。');
  }else if(mode==='divmod'){
    hint='数余数：商＝转过几整圈，余＝停在第几个';
    expr=N+' ÷ '+T+' ＝ '+q+' 余 '+rawR;
    res='把 <b>'+N+'</b> 个每 <b>'+T+'</b> 个一圈地分：能分成 <b>'+q+'</b> 个完整周期，剩 <b>'+rawR+'</b> 个。'+(rawR===0?'余 0——刚好分完，第 '+N+' 个是某一整圈的最后一个（第 '+T+' 个）。':'这剩下的 '+rawR+' 个从头排起，第 '+N+' 个正是新一圈里的<b>第 '+r+' 个</b>。');
  }else{
    hint='星期／日期型：第 N 天在 T 天一周里排第几';
    expr=N+' ÷ '+T;
    const dayName=T===7?'（星期'+LABELS[r-1]+'）':'';
    res='把 T 当一周的天数。第 <b>'+N+'</b> 天：<b>'+N+'÷'+T+'＝'+q+' 余 '+rawR+'</b>，经过了 <b>'+q+'</b> 个完整周期。'+(rawR===0?'余 0，正好是一周的<b>最后一天（第 '+T+' 天）</b>'+(T===7?'（星期'+LABELS[T-1]+'）':'')+'。':'余 '+rawR+'，是这一周里的<b>第 '+r+' 天</b>'+dayName+'。')+' 只要从第 1 天对齐，天数按 T 循环，就能一步定位。';
  }
  $('#s1').textContent=T;
  $('#s2').textContent=q;
  $('#s3').textContent=r;
  $('#hint').textContent=hint;$('#expr').textContent=expr;$('#result').innerHTML=res;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render();});
[cT,cN].forEach(el=>el.oninput=render);
const ri=(a,b,s=1)=>{const n=Math.floor((b-a)/s)+1;return a+s*Math.floor(Math.random()*n);};
$('#rand').onclick=()=>{const T=ri(2,7,1);const N=ri(T+1,60,1);cT.value=T;cN.value=N;render();};
// quiz
let solved=new Set();
$$('.question').forEach((q,i)=>{
  const btn=q.querySelector('button'),inp=q.querySelector('input'),fb=q.querySelector('.feedback');
  const target=+q.dataset.answer,tol=+q.dataset.tol;fb.dataset.tip=fb.textContent;
  const check=()=>{
    const v=parseFloat(inp.value);
    if(isNaN(v)){q.classList.remove('correct');q.classList.add('wrong');fb.textContent='先填一个数再判断哦。';solved.delete(i);}
    else if(Math.abs(v-target)<=tol){q.classList.add('correct');q.classList.remove('wrong');fb.textContent='答对了！第 N 个就在这组里的第 '+fmt(target)+' 个。';solved.add(i);}
    else{q.classList.add('wrong');q.classList.remove('correct');fb.textContent='再想想：'+fb.dataset.tip;solved.delete(i);}
    $('#score').textContent=solved.size;
  };
  btn.onclick=check;inp.addEventListener('keydown',e=>{if(e.key==='Enter')check();});
});
$('#resetQuiz').onclick=()=>{solved.clear();$('#score').textContent=0;$$('.question').forEach(q=>{q.classList.remove('correct','wrong');q.querySelector('input').value='';const fb=q.querySelector('.feedback');fb.textContent=fb.dataset.tip;});};
render();

// <<<PAGE_BEHAVIOR_END>>>
}
