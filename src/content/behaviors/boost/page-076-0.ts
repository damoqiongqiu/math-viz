// @ts-nocheck
// 页面行为模块：从 boost/composite-shape-area.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
let mode='split';
const cA=$('#cA'),cB=$('#cB'),cC=$('#cC'),cD=$('#cD');
const gShape=$('#gShape'),gAux=$('#gAux');
const U=24,OX=70,OY=40;
const gx=c=>OX+c*U, gy=r=>OY+r*U;
function clearG(g){while(g.firstChild)g.removeChild(g.firstChild);}
function el(g,tag,attrs){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);g.appendChild(e);return e;}
function rect(g,x,y,w,h,cls){el(g,'rect',{x:gx(x),y:gy(y),width:w*U,height:h*U,class:cls});}
function txt(g,x,y,cls,str){const t=el(g,'text',{x:gx(x),y:gy(y),class:cls});t.textContent=str;}
function render(){
  const A=+cA.value,B=+cB.value;let C=Math.min(+cC.value,A-1),D=Math.min(+cD.value,B-1);
  $('#oA').value=A;$('#oB').value=B;$('#oC').value=C;$('#oD').value=D;
  clearG(gShape);clearG(gAux);
  // L-shape: outer A×B with top-right notch C×D removed
  const total=A*B-C*D;
  let hint,expr,res,s1,method;
  // draw L outline always as reference (ghost outer)
  el(gAux,'rect',{x:gx(0),y:gy(0),width:A*U,height:B*U,class:'ghost'});
  if(mode==='split'){
    // bottom rect: A × (B-D); top-left rect: (A-C) × D
    rect(gShape,0,D,A,B-D,'rmA');
    rect(gShape,0,0,A-C,D,'rmB');
    el(gAux,'line',{class:'cut',x1:gx(0),y1:gy(D),x2:gx(A-C),y2:gy(D)});
    txt(gAux,A/2-0.5,D+(B-D)/2,'dlbl','块① '+A+'×'+(B-D));
    txt(gAux,(A-C)/2-0.5,D/2,'dlbl','块② '+(A-C)+'×'+D);
    hint='分割：切成上下两个长方形相加';
    expr=`${A}×${B-D} ＋ ${A-C}×${D}`;
    s1=`${A}×${B-D} ＋ ${A-C}×${D}`;method='分割相加';
    res=`切成下块 <b>${A}×${B-D}＝${A*(B-D)}</b> 和左上块 <b>${A-C}×${D}＝${(A-C)*D}</b>，相加得 <b>${total}</b> 格²。`;
  }else if(mode==='fill'){
    // full rect minus notch
    rect(gShape,0,0,A,B,'rmA');
    rect(gShape,A-C,0,C,D,'rmB');
    el(gAux,'line',{class:'cut',x1:gx(A-C),y1:gy(0),x2:gx(A-C),y2:gy(D)});
    el(gAux,'line',{class:'cut',x1:gx(A-C),y1:gy(D),x2:gx(A),y2:gy(D)});
    txt(gAux,(A-C)/2-1,B/2,'dlbl','大长方形 '+A+'×'+B);
    txt(gAux,A-C+0.2,D/2,'glbl','空白 '+C+'×'+D);
    hint='添补：补成大长方形，再减空白';
    expr=`${A}×${B} − ${C}×${D}`;
    s1=`${A}×${B} − ${C}×${D}`;method='添补相减';
    res=`补成完整大长方形 <b>${A}×${B}＝${A*B}</b>，减去右上空白 <b>${C}×${D}＝${C*D}</b>，得 <b>${total}</b> 格²。`;
  }else{
    // move: shift top-left block to the right to fill notch => single rectangle A × (B-D) + leftover?
    // rearrange L into rectangle of width A and height that keeps area: show equal rectangle A × total/A only when divisible; else show conceptual
    rect(gShape,0,D,A,B-D,'rmA');
    // moved block placed to the right of notch region at top: originally (A-C)×D top-left, move it to fill (C wide? ) -> place as strip
    rect(gShape,0,0,A-C,D,'rmB');
    // arrow suggests moving top block down/right
    el(gAux,'line',{class:'arrow',x1:gx((A-C)/2),y1:gy(D+0.4),x2:gx((A-C)/2),y2:gy(B-0.4),'marker-end':'url(#ah)'});
    txt(gAux,0,-0.4,'dlbl','把上块并入下块，凑成规整拼块');
    hint='平移：并块凑成规整长方形';
    expr=`总面积 ＝ ${A}×${B} − ${C}×${D}`;
    s1=`合计 ${total}`;method='平移重组';
    res=`把上面的小块平移并入下方，面积一格不多一格不少，仍是 <b>${total}</b> 格²。平移只是换个形状，不改面积。`;
  }
  $('#hint').textContent=hint;$('#expr').textContent=expr;
  $('#s1').textContent=s1;$('#s2').textContent=total+' 格²';$('#s3').textContent=method;
  $('#result').innerHTML=res;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render()});
[cA,cB,cC,cD].forEach(e=>e.oninput=render);
const ri=(a,b,s=1)=>{const n=Math.floor((b-a)/s)+1;return a+s*Math.floor(Math.random()*n)};
$('#rand').onclick=()=>{cA.value=ri(5,18,1);cB.value=ri(4,12,1);cC.value=ri(1,+cA.value-1,1);cD.value=ri(1,+cB.value-1,1);render()};
// quiz
let solved=new Set();
$$('.question').forEach((q,i)=>{
  const btn=q.querySelector('button'),inp=q.querySelector('input'),fb=q.querySelector('.feedback');
  const target=+q.dataset.answer,tol=+q.dataset.tol;fb.dataset.tip=fb.textContent;
  const check=()=>{
    const v=parseFloat(inp.value);
    if(isNaN(v)){q.classList.remove('correct');q.classList.add('wrong');fb.textContent='先填一个数再判断哦。';solved.delete(i);}
    else if(Math.abs(v-target)<=tol){q.classList.add('correct');q.classList.remove('wrong');fb.textContent='答对了！'+q.querySelector('h3').textContent+' → '+target+' 格²';solved.add(i);}
    else{q.classList.add('wrong');q.classList.remove('correct');fb.textContent='再想想：'+fb.dataset.tip;solved.delete(i);}
    $('#score').textContent=solved.size;
  };
  btn.onclick=check;inp.addEventListener('keydown',e=>{if(e.key==='Enter')check();});
});
$('#resetQuiz').onclick=()=>{solved.clear();$('#score').textContent=0;$$('.question').forEach(q=>{q.classList.remove('correct','wrong');q.querySelector('input').value='';const fb=q.querySelector('.feedback');fb.textContent=fb.dataset.tip;});};
render();

// <<<PAGE_BEHAVIOR_END>>>
}
