// @ts-nocheck
// 页面行为模块：从 boost/area-shortcuts.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
let mode='cut';
const cA=$('#cA'),cB=$('#cB'),cC=$('#cC');
const gShape=$('#gShape'),gAux=$('#gAux');
const U=26,OX=90,OY=36;
const gx=c=>OX+c*U, gy=r=>OY+r*U;
function clearG(g){while(g.firstChild)g.removeChild(g.firstChild);}
function poly(g,pts,cls){const p=document.createElementNS(NS,'polygon');p.setAttribute('class',cls);p.setAttribute('points',pts.map(a=>gx(a[0])+','+gy(a[1])).join(' '));g.appendChild(p);return p;}
function line(g,x1,y1,x2,y2,cls,marker){const l=document.createElementNS(NS,'line');l.setAttribute('class',cls);l.setAttribute('x1',gx(x1));l.setAttribute('y1',gy(y1));l.setAttribute('x2',gx(x2));l.setAttribute('y2',gy(y2));if(marker)l.setAttribute('marker-end','url(#mah)');g.appendChild(l);}
function text(g,x,y,str){const t=document.createElementNS(NS,'text');t.setAttribute('class','dimlbl');t.setAttribute('x',gx(x));t.setAttribute('y',gy(y));t.textContent=str;g.appendChild(t);}
function render(){
  const A=+cA.value,B=+cB.value;let C=+cC.value;
  clearG(gShape);clearG(gAux);
  let area,hint,expr,res,s1,method;
  if(mode==='cut'){
    C=Math.min(C,A-1,B-1);
    $('#lblA').firstChild.textContent='拼后长（格）';$('#lblB').firstChild.textContent='拼后宽（格）';$('#lblC').firstChild.textContent='凸块高度（格）';
    // staircase shape, area == A*B (cut protruding, paste to notch)
    const s=C;
    poly(gShape,[[0,0],[A-s,0],[A-s,s],[A,s],[A,B],[0,B]],'pc');
    poly(gShape,[[A-s,0],[A,0],[A,s],[A-s,s]],'pc2'); // the piece to cut
    line(gAux,A-s,0,A-s,s,'cutline');
    line(gAux,A-(s/2),s,A-(s/2),B,'movearrow',true);
    text(gAux,0,-0.4,'剪下右上凸块，补到下方 → 拼成长方形');
    area=A*B;hint='割补：凸块补到缺口，凑成长方形';expr=`${A} × ${B}`;s1=`${A} × ${B}`;method='割补';
    res=`把右上凸出的 <b>${s}×${s}</b> 块剪下、补到下方缺口，凑成 <b>${A}×${B}</b> 的长方形，面积 <b>${A}×${B}＝${area}</b> 格²，割补前后不变。`;
  }else if(mode==='shift'){
    C=Math.min(C,A-1);
    $('#lblA').firstChild.textContent='底（格）';$('#lblB').firstChild.textContent='高（格）';$('#lblC').firstChild.textContent='倾斜量（格）';
    const sh=C;
    // parallelogram: base A, height B, sheared by sh
    poly(gShape,[[sh,0],[sh+A,0],[A,B],[0,B]],'pc');
    // left triangle to move
    poly(gShape,[[0,B],[sh,0],[sh,B]],'pc2');
    line(gAux,sh,0,sh,B,'cutline');
    line(gAux,sh+A*0.5,B+0.3,A+ (sh*0)+A*0.02,B+0.3,'',false);
    line(gAux,1,B*0.5,A+0.6,B*0.5,'movearrow',true);
    text(gAux,0,-0.4,'左边直角三角形 → 平移到右边，拼成长方形');
    area=A*B;hint='平移：左三角补到右边＝底×高';expr=`${A} × ${B}`;s1=`${A} × ${B}`;method='平移';
    res=`把左边的直角三角形平移到右边缺口，斜的平行四边形就变成 <b>${A}×${B}</b> 的长方形，面积 <b>底×高＝${A}×${B}＝${area}</b> 格²。`;
  }else{
    // combo: big A×B minus small hole (5×2 style scaled by C)
    $('#lblA').firstChild.textContent='大长（格）';$('#lblB').firstChild.textContent='大宽（格）';$('#lblC').firstChild.textContent='缺口边长（格）';
    const h=Math.min(C,A-2,B-2);
    poly(gShape,[[0,0],[A,0],[A,B],[0,B]],'pc');
    // notch hole in interior (rectangle h × h) drawn as pc2 hole outline
    const hx=A-h-1,hy=B-h-1;
    poly(gShape,[[hx,hy],[hx+h,hy],[hx+h,hy+h],[hx,hy+h]],'pc2');
    line(gAux,hx,hy,hx+h,hy,'cutline');line(gAux,hx+h,hy,hx+h,hy+h,'cutline');line(gAux,hx+h,hy+h,hx,hy+h,'cutline');line(gAux,hx,hy+h,hx,hy,'cutline');
    text(gAux,0,-0.4,'大长方形 面积 − 挖掉的小块 面积');
    const big=A*B,small=h*h;area=big-small;
    hint='组合：大面积 − 挖掉的小面积';expr=`${A}×${B} − ${h}×${h}`;s1=`${A}×${B} − ${h}×${h}`;method='大减小';
    res=`大长方形面积 <b>${A}×${B}＝${big}</b>，挖掉 <b>${h}×${h}＝${small}</b> 的小块，剩下 <b>${big}−${small}＝${area}</b> 格²。`;
  }
  $('#oA').value=A;$('#oB').value=B;$('#oC').value=C;
  $('#hint').textContent=hint;$('#expr').textContent=expr;
  $('#s1').textContent=s1;$('#s2').textContent=area+' 格²';$('#s3').textContent=method;
  $('#result').innerHTML=res;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render()});
[cA,cB,cC].forEach(el=>el.oninput=render);
const ri=(a,b,s=1)=>{const n=Math.floor((b-a)/s)+1;return a+s*Math.floor(Math.random()*n)};
$('#rand').onclick=()=>{cA.value=ri(5,16,1);cB.value=ri(4,12,1);cC.value=ri(1,4,1);render()};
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
