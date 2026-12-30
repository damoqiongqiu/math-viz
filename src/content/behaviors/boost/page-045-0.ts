// @ts-nocheck
// 页面行为模块：从 boost/perimeter-shortcuts.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
let mode='stair';
const cA=$('#cA'),cB=$('#cB'),cC=$('#cC');
const poly=$('#poly'),glow=$('#glow'),gGhost=$('#gGhost'),gDim=$('#gDim');
// plot coordinate: unit cell = U px, origin offset
const U=24,OX=70,OY=40;
const gx=c=>OX+c*U, gy=r=>OY+r*U;
function clearG(g){while(g.firstChild)g.removeChild(g.firstChild);}
function rectGhost(x0,y0,w,h){const r=document.createElementNS(NS,'rect');r.setAttribute('class','ghost');r.setAttribute('x',gx(x0));r.setAttribute('y',gy(y0));r.setAttribute('width',w*U);r.setAttribute('height',h*U);gGhost.appendChild(r);}
function dim(x1,y1,x2,y2,label){const l=document.createElementNS(NS,'line');l.setAttribute('class','dimline');l.setAttribute('x1',x1);l.setAttribute('y1',y1);l.setAttribute('x2',x2);l.setAttribute('y2',y2);gDim.appendChild(l);if(label){const t=document.createElementNS(NS,'text');t.setAttribute('class','dimlbl');t.setAttribute('x',(x1+x2)/2-6);t.setAttribute('y',(y1+y2)/2-4);t.textContent=label;gDim.appendChild(t);}}
function render(){
  const A=+cA.value,B=+cB.value,C=Math.min(+cC.value,A-1,B-1);
  $('#oA').value=A;$('#oB').value=B;$('#oC').value=C;
  clearG(gGhost);clearG(gDim);
  let pts,peri,hint,expr,res,s1,area='—';
  if(mode==='stair'){
    $('#lblA').firstChild.textContent='外框长（格）';$('#lblB').firstChild.textContent='外框宽（格）';$('#lblC').firstChild.textContent='台阶高度（格）';
    // staircase: top-left block removed pattern -> perimeter == bounding box
    const s=C; // step size
    pts=[[0,0],[A-s,0],[A-s,s],[A,s],[A,B],[0,B]];
    peri=2*(A+B);
    rectGhost(0,0,A,B);
    hint='台阶形：平移后＝外框周长';
    expr=`(${A}＋${B})×2`;
    s1=`${A} × ${B}`;
    res=`把凸出的横竖边平移到外框上，台阶形正好补成 <b>${A}×${B}</b> 的长方形，周长 <b>(${A}＋${B})×2＝${peri}</b> 格，和外框一样。`;
  }else if(mode==='notch'){
    $('#lblA').firstChild.textContent='外框长（格）';$('#lblB').firstChild.textContent='外框宽（格）';$('#lblC').firstChild.textContent='缺口大小（格）';
    const s=C;
    // corner notch cut from top-right
    pts=[[0,0],[A-s,0],[A-s,s],[A,s],[A,B],[0,B]];
    peri=2*(A+B); // corner notch keeps perimeter
    rectGhost(0,0,A,B);
    hint='角上缺口：周长不变';
    expr=`(${A}＋${B})×2`;
    s1=`${A} × ${B}`;
    res=`在角上剪一个 <b>${s}×${s}</b> 的缺口，多出的两条边和缺掉的两条边一样长，周长仍是 <b>(${A}＋${B})×2＝${peri}</b> 格。`;
  }else{
    $('#lblA').firstChild.textContent='每块长（格）';$('#lblB').firstChild.textContent='每块宽（格）';$('#lblC').firstChild.textContent='（组合模式不用）';
    // two identical rectangles side by side horizontally -> combined A*2 wide, B tall
    pts=[[0,0],[A*2,0],[A*2,B],[0,B]];
    const share=B; // shared vertical edge length = B
    peri=2*(2*A+B); // = 2*A*2 + 2*B
    const twoP=2*(2*(A+B));
    rectGhost(A,0,0,B); // marker line
    // dashed shared edge
    const l=document.createElementNS(NS,'line');l.setAttribute('x1',gx(A));l.setAttribute('y1',gy(0));l.setAttribute('x2',gx(A));l.setAttribute('y2',gy(B));l.setAttribute('stroke','#d69a2f');l.setAttribute('stroke-width','2.4');l.setAttribute('stroke-dasharray','5 4');gDim.appendChild(l);
    const t=document.createElementNS(NS,'text');t.setAttribute('class','dimlbl');t.setAttribute('x',gx(A)-40);t.setAttribute('y',gy(B/2));t.textContent='公共边不算';gDim.appendChild(t);
    hint='组合图形：减去 2 条公共边';
    expr=`${twoP}−2×${share}`;
    s1=`${A*2} × ${B}`;
    peri=twoP-2*share;
    res=`两块 <b>${A}×${B}</b> 拼合，各自周长 ${2*(A+B)}，和 <b>${twoP}</b>；中间贴合的一条边两块各去掉一次，减 <b>2×${share}＝${2*share}</b>，得 <b>${peri}</b> 格。`;
  }
  const ptStr=pts.map(p=>gx(p[0])+','+gy(p[1])).join(' ');
  poly.setAttribute('points',ptStr);glow.setAttribute('points',ptStr);
  $('#hint').textContent=hint;$('#expr').textContent=expr;
  $('#s1').textContent=s1;$('#s2').textContent=peri+' 格';$('#s3').textContent=area;
  $('#result').innerHTML=res;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render()});
[cA,cB,cC].forEach(el=>el.oninput=render);
const ri=(a,b,s=1)=>{const n=Math.floor((b-a)/s)+1;return a+s*Math.floor(Math.random()*n)};
$('#rand').onclick=()=>{cA.value=ri(4,16,1);cB.value=ri(3,12,1);cC.value=ri(1,4,1);render()};
// quiz
let solved=new Set();
$$('.question').forEach((q,i)=>{
  const btn=q.querySelector('button'),inp=q.querySelector('input'),fb=q.querySelector('.feedback');
  const target=+q.dataset.answer,tol=+q.dataset.tol;fb.dataset.tip=fb.textContent;
  const check=()=>{
    const v=parseFloat(inp.value);
    if(isNaN(v)){q.classList.remove('correct');q.classList.add('wrong');fb.textContent='先填一个数再判断哦。';solved.delete(i);}
    else if(Math.abs(v-target)<=tol){q.classList.add('correct');q.classList.remove('wrong');fb.textContent='答对了！'+q.querySelector('h3').textContent+' → '+target+' 格';solved.add(i);}
    else{q.classList.add('wrong');q.classList.remove('correct');fb.textContent='再想想：'+fb.dataset.tip;solved.delete(i);}
    $('#score').textContent=solved.size;
  };
  btn.onclick=check;inp.addEventListener('keydown',e=>{if(e.key==='Enter')check();});
});
$('#resetQuiz').onclick=()=>{solved.clear();$('#score').textContent=0;$$('.question').forEach(q=>{q.classList.remove('correct','wrong');q.querySelector('input').value='';const fb=q.querySelector('.feedback');fb.textContent=fb.dataset.tip;});};
render();

// <<<PAGE_BEHAVIOR_END>>>
}
