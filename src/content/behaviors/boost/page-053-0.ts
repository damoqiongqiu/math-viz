// @ts-nocheck
// 页面行为模块：从 boost/triangle-area.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
const fmt=n=>{const r=Math.round(n*100)/100;return Number.isInteger(r)?String(r):r.toFixed(2).replace(/0$/,'')};
let mode='pair';
const cB=$('#cB'),cH=$('#cH'),cS=$('#cS');
const gMain=$('#gMain'),gAux=$('#gAux');
// coordinate: baseline at bottom, unit U
const U=22,OX=60,BASEY=250;
const gx=c=>OX+c*U, gy_up=h=>BASEY-h*U;
function clearG(g){while(g.firstChild)g.removeChild(g.firstChild);}
function el(g,tag,attrs){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);g.appendChild(e);return e;}
function txt(g,x,y,cls,str){const t=el(g,'text',{x,y,class:cls});t.textContent=str;return t;}
function render(){
  const B=+cB.value,H=+cH.value;let S=+cS.value;
  clearG(gMain);clearG(gAux);
  let area,hint,expr,res,s3;
  const paraArea=B*H;area=B*H/2;
  if(mode==='pair'){
    $('#ctlS').style.display='none';
    // triangle apex at left over base, plus flipped copy to make parallelogram
    const ax=0; // apex x offset (格) — put apex above left third
    const apexX=Math.round(B*0.35);
    el(gMain,'polygon',{class:'tri',points:`${gx(0)},${gy_up(0)} ${gx(B)},${gy_up(0)} ${gx(apexX)},${gy_up(H)}`});
    el(gMain,'polygon',{class:'tri2',points:`${gx(B)},${gy_up(0)} ${gx(apexX)},${gy_up(H)} ${gx(apexX+B)},${gy_up(H)}`});
    el(gAux,'line',{class:'hdash',x1:gx(apexX),y1:gy_up(0),x2:gx(apexX),y2:gy_up(H)});
    txt(gAux,gx(apexX)+6,gy_up(H/2),'ylbl','高 '+H);
    txt(gAux,gx(B/2)-10,gy_up(0)+20,'clbl','底 '+B);
    hint='拼合：两个三角形＝平行四边形';expr=`${B}×${H}÷2`;s3=paraArea+' 格²';
    res=`两个相同三角形拼成 <b>${B}×${H}</b> 的平行四边形，面积 ${paraArea}；一个三角形取一半 <b>${B}×${H}÷2＝${fmt(area)}</b> 格²。`;
  }else if(mode==='cut'){
    $('#ctlS').style.display='none';
    const apexX=Math.round(B*0.4);
    // original triangle
    el(gMain,'polygon',{class:'tri',points:`${gx(0)},${gy_up(0)} ${gx(B)},${gy_up(0)} ${gx(apexX)},${gy_up(H)}`});
    // mid cut line at H/2, rectangle base B × H/2
    el(gAux,'line',{class:'hdash',x1:gx(0),y1:gy_up(H/2),x2:gx(B),y2:gy_up(H/2)});
    el(gAux,'rect',{x:gx(0),y:gy_up(H/2),width:B*U,height:(H/2)*U,fill:'none',stroke:'#6db4c8','stroke-width':'2.2','stroke-dasharray':'5 4'});
    txt(gAux,gx(0)+6,gy_up(H/2)-6,'clbl','沿半高剪开→拼成长方形');
    txt(gAux,gx(B/2)-8,gy_up(0)+20,'clbl','底 '+B);
    hint='割补：剪半高，拼成长方形';expr=`${B}×${fmt(H/2)}`;s3='长方形 '+fmt(B*(H/2))+' 格²';
    res=`沿一半高的位置剪开、把上半旋转补到旁边，拼成 <b>底 ${B} × 高 ${fmt(H/2)}</b> 的长方形，面积 <b>${B}×${fmt(H/2)}＝${fmt(area)}</b> 格²，正是底×高÷2。`;
  }else{
    $('#ctlS').style.display='';$('#lblS').firstChild.textContent='顶点左右位置（格）';
    cS.max=B+8;S=+cS.value;
    // shear: apex slides horizontally, base & height fixed -> area unchanged
    el(gMain,'polygon',{class:'tri',points:`${gx(0)},${gy_up(0)} ${gx(B)},${gy_up(0)} ${gx(S)},${gy_up(H)}`});
    el(gAux,'line',{class:'hdash',x1:gx(S),y1:gy_up(0),x2:gx(S),y2:gy_up(H)});
    txt(gAux,gx(S)+6,gy_up(H/2),'ylbl','高 '+H);
    txt(gAux,gx(B/2)-8,gy_up(0)+20,'clbl','底 '+B);
    hint='等积：顶点滑动，底高不变→面积不变';expr=`${B}×${H}÷2`;s3='不随顶点变';
    res=`底 ${B}、高 ${H} 都不变，只把顶点左右滑到第 ${S} 格。不管三角形多斜，面积都是 <b>${B}×${H}÷2＝${fmt(area)}</b> 格²。`;
  }
  $('#oB').value=B;$('#oH').value=H;$('#oS').value=S;
  $('#hint').textContent=hint;$('#expr').textContent=expr;
  $('#s1').textContent=`${B} × ${H}`;$('#s2').textContent=fmt(area)+' 格²';$('#s3').textContent=s3;
  $('#result').innerHTML=res;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;if(mode==='shear')cS.value=3;render()});
[cB,cH,cS].forEach(el2=>el2.oninput=render);
const ri=(a,b,s=1)=>{const n=Math.floor((b-a)/s)+1;return a+s*Math.floor(Math.random()*n)};
$('#rand').onclick=()=>{cB.value=ri(4,18,1);cH.value=ri(3,12,1);cS.value=ri(0,+cB.value,1);render()};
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
