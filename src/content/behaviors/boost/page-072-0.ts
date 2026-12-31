// @ts-nocheck
// 页面行为模块：从 boost/direct-inverse-proportion-problems.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>{const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):r.toFixed(2).replace(/0+$/,'').replace(/\.$/,'')};
let mode='direct';
const cK=$('#cK'),cX=$('#cX'),plot=$('#plot');
// plot geometry
const PW=520,PH=300,ML=46,MB=42,MT=20,MR=24;
const x0=ML,y0=PH-MB,xR=PW-MR,yT=MT;
const XMAX=13,YMAX=14; // axis ranges (units)
const px=x=>x0+(x/XMAX)*(xR-x0);
const py=y=>y0-(Math.min(y,YMAX)/YMAX)*(y0-yT);
function svgAxes(){
  let g='<g stroke="#cfe0dc" stroke-width="1">';
  for(let x=1;x<XMAX;x++){g+=`<line x1="${px(x).toFixed(1)}" y1="${yT}" x2="${px(x).toFixed(1)}" y2="${y0}"/>`;}
  for(let y=2;y<=YMAX;y+=2){g+=`<line x1="${x0}" y1="${py(y).toFixed(1)}" x2="${xR}" y2="${py(y).toFixed(1)}"/>`;}
  g+='</g>';
  g+=`<line x1="${x0}" y1="${y0}" x2="${xR}" y2="${y0}" stroke="#5b7d7a" stroke-width="2"/>`;
  g+=`<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${yT}" stroke="#5b7d7a" stroke-width="2"/>`;
  g+=`<text x="${xR}" y="${y0+26}" class="axis-label" font-size="13" font-weight="700" text-anchor="end" font-family="Consolas,monospace">x</text>`;
  g+=`<text x="${x0-26}" y="${yT+10}" class="axis-label" font-size="13" font-weight="700" font-family="Consolas,monospace">y</text>`;
  g+=`<text x="${x0-8}" y="${y0+4}" class="axis-label" font-size="11" text-anchor="end" font-family="Consolas,monospace">0</text>`;
  return g;
}
function directCurve(k){
  // y=kx, clip to box
  let x2=XMAX, y2=k*XMAX;
  if(y2>YMAX){x2=YMAX/k;y2=YMAX;}
  return `<line x1="${px(0)}" y1="${py(0)}" x2="${px(x2).toFixed(1)}" y2="${py(y2).toFixed(1)}" stroke="#25b0a8" stroke-width="3"/>`;
}
function inverseCurve(k){
  // y=k/x
  let pts=[];
  for(let i=0;i<=120;i++){
    const x=0.6+i*(XMAX-0.6)/120;
    const y=k/x;
    if(y<=YMAX+0.5&&y>0) pts.push(`${px(x).toFixed(1)},${py(y).toFixed(1)}`);
  }
  return `<polyline points="${pts.join(' ')}" fill="none" stroke="#e0913a" stroke-width="3"/>`;
}
function marker(x,y,color){
  const cx=px(x),cy=py(Math.min(y,YMAX));
  return `<line x1="${cx.toFixed(1)}" y1="${y0}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${color}" stroke-width="1.4" stroke-dasharray="3 3"/>`
    +`<line x1="${x0}" y1="${cy.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${color}" stroke-width="1.4" stroke-dasharray="3 3"/>`
    +`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.5" fill="#fff" stroke="${color}" stroke-width="3"/>`;
}
function render(){
  const k=+cK.value, x=+cX.value;
  $('#oK').value=k;$('#oX').value=x;
  let svg=svgAxes(),hint,expr,res,resCls='';
  if(mode==='direct'){
    const y=k*x;
    svg+=directCurve(k)+marker(x,y,'#116066');
    $('#lblKt').textContent='单价 k（元/米）';$('#lblXt').textContent='数量 x（米）';
    $('#lb1').firstChild.textContent='单价 k';$('#lb2').firstChild.textContent='数量 x';$('#lb3').firstChild.textContent='总价 y';
    $('#s1').textContent=fmt(k);$('#s2').textContent=fmt(x);$('#s3').textContent=fmt(y);
    hint='正比例：总价 ＝ 单价 × 数量';expr=`y ＝ ${fmt(k)} × ${fmt(x)}`;
    res=`单价 k＝<b>${fmt(k)}</b> 不变。数量 ${fmt(x)} 米时，总价 y＝<b>${fmt(k)}×${fmt(x)}＝${fmt(y)}</b>。检验商：y÷x＝${fmt(y)}÷${fmt(x)}＝<b>${fmt(k)}</b>，始终等于 k，所以图象是过原点的直线。`;
  }else if(mode==='inverse'){
    const y=k/x;
    svg+=inverseCurve(k)+marker(x,y,'#b46e1e');
    resCls='inv';
    $('#lblKt').textContent='工作总量 k';$('#lblXt').textContent='人数 x';
    $('#lb1').firstChild.textContent='总量 k';$('#lb2').firstChild.textContent='人数 x';$('#lb3').firstChild.textContent='天数 y';
    $('#s1').textContent=fmt(k);$('#s2').textContent=fmt(x);$('#s3').textContent=fmt(y);
    hint='反比例：天数 ＝ 工作总量 ÷ 人数';expr=`y ＝ ${fmt(k)} ÷ ${fmt(x)}`;
    res=`工作总量 k＝<b>${fmt(k)}</b> 不变。${fmt(x)} 个人时，天数 y＝<b>${fmt(k)}÷${fmt(x)}＝${fmt(y)}</b>。检验积：x×y＝${fmt(x)}×${fmt(y)}＝<b>${fmt(k)}</b>，始终等于 k，所以图象是一条双曲线。`;
  }else{
    // judge: draw both, highlight the direct marker; compare 商 vs 积
    const yd=k*x;
    svg+='<g opacity=".95">'+directCurve(k)+inverseCurve(k)+'</g>';
    svg+=marker(x,yd,'#116066');
    $('#lblKt').textContent='比例常数 k';$('#lblXt').textContent='自变量 x';
    $('#lb1').firstChild.textContent='常数 k';$('#lb2').firstChild.textContent='自变量 x';$('#lb3').firstChild.textContent='商 与 积';
    $('#s1').textContent=fmt(k);$('#s2').textContent=fmt(x);$('#s3').textContent='商'+fmt(k)+' 积'+fmt(k*x);
    hint='判断：同增同减看商，一增一减看积';expr=`y÷x＝${fmt(k)}　x·y＝${fmt(k*x)}`;
    res=`同一组常数 k＝${fmt(k)}：<b>正比例</b> y＝kx 让 y÷x 恒为 <b>${fmt(k)}</b>（蓝直线，同增同减）；<b>反比例</b> y＝k÷x 让 x·y 恒为 <b>${fmt(k*x)}</b>（橙曲线，一增一减）。做题先看两量同增同减还是一增一减，再决定用商还是用积。`;
  }
  plot.innerHTML=svg;
  $('#hint').textContent=hint;$('#expr').textContent=expr;
  const r=$('#result');r.className='result'+(resCls?' '+resCls:'');r.innerHTML=res;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render();});
[cK,cX].forEach(el=>el.oninput=render);
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
$('#rand').onclick=()=>{cK.value=ri(2,12);cX.value=ri(1,12);render();};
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
