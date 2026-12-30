// @ts-nocheck
// 页面行为模块：从 boost/advanced-fraction-word-problems.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>{const r=Math.round(n*1000)/1000;return Number.isInteger(r)?String(r):(Math.round(r*100)/100).toString()};
// 分率档位：滑块 1..5 → 分率
const FR=[{n:1,d:5,t:'1/5'},{n:1,d:4,t:'1/4'},{n:1,d:3,t:'1/3'},{n:1,d:2,t:'1/2'},{n:2,d:3,t:'2/3'}];
let mode='grow';
const cTot=$('#cTot'),cP1=$('#cP1'),cP2=$('#cP2'),bar=$('#bar');
function seg(cls,pct,label){return `<div class="tseg ${cls}" style="width:${pct}%">${pct>9?label:''}</div>`;}
function render(){
  const T=+cTot.value, f1=FR[+cP1.value-1], f2=FR[+cP2.value-1];
  const r1=f1.n/f1.d, r2=f2.n/f2.d;
  $('#oTot').value=T; $('#oP1').value=f1.t; $('#oP2').value=f2.t;
  let hint,expr,res,uWhat,uVal,uExtra='',aLbl,bLbl,rLbl,aVal,bVal,rVal;
  if(mode==='grow'){
    $('#lblP1').textContent='多几分之几'; $('#lblP2').textContent='第二步分率（本模式不用）';
    $('#cHint').textContent='增减型：以乙为单位1，甲＝乙×(1+这个分率)。第二步滑块此模式暂不参与。';
    const jia=T*(1+r1), extra=T*r1;
    hint='增减型：先定谁是单位1，再乘 (1±分率)';
    expr='乙×(1+分率)';
    uWhat='乙（标准）'; uVal='乙 = '+fmt(T);
    const total=T+extra, wB=T/total*100, wE=extra/total*100;
    bar.innerHTML=seg('u',wB,'乙 '+fmt(T))+seg('s2',wE,'多 '+fmt(extra));
    aLbl='乙（单位1）'; aVal=fmt(T);
    bLbl='多出的部分'; bVal=fmt(extra);
    rLbl='甲＝乙×(1+分率)'; rVal=fmt(jia);
    res=`以<b>乙</b>为单位1，乙＝${fmt(T)}。「甲比乙多 ${f1.t}」就是甲＝乙×(1+${f1.t})＝${fmt(T)}×${fmt(1+r1)}＝<b>${fmt(jia)}</b>。多出来的一段＝${fmt(T)}×${f1.t}＝<b>${fmt(extra)}</b>。`;
  }else if(mode==='chain'){
    $('#lblP1').textContent='第一步分率（占全部）'; $('#lblP2').textContent='第二步分率（占剩下）';
    $('#cHint').textContent='连续分率：第一步以全部为单位1，第二步换成以「剩下」为单位1，把分率连乘。';
    const a=T*r1, rest1=T*(1-r1), b=rest1*r2, rest2=rest1-b;
    hint='连续分率：第二步的单位1是「剩下」，不是全部';
    expr='总量×剩余分率×分率';
    uWhat='第二步＝剩下'; uVal='剩下 = '+fmt(rest1);
    uExtra=`<span class="chip">连乘 ${fmt(T)}×${fmt(1-r1)}×${f2.t}</span>`;
    const wA=r1*100, wB=b/T*100, wR=rest2/T*100;
    bar.innerHTML=seg('s1',wA,'第一步 '+fmt(a))+seg('s2',wB,'第二步 '+fmt(b))+seg('rest',wR,'再剩 '+fmt(rest2));
    aLbl='第一步的量'; aVal=fmt(a);
    bLbl='第二步的量'; bVal=fmt(b);
    rLbl='最后再剩'; rVal=fmt(rest2);
    res=`第一步以<b>全部 ${fmt(T)}</b>为单位1，取 ${f1.t}＝<b>${fmt(a)}</b>，剩下 ${fmt(T)}×(1−${f1.t})＝<b>${fmt(rest1)}</b>。第二步换成以<b>剩下 ${fmt(rest1)}</b>为单位1，取 ${f2.t}＝<b>${fmt(b)}</b>，也就是 ${fmt(T)}×${fmt(1-r1)}×${f2.t}＝<b>${fmt(b)}</b>。`;
  }else{
    $('#lblP1').textContent='同一个分率'; $('#lblP2').textContent='第二步分率（本模式不用）';
    $('#cHint').textContent='单位1切换：同一句「用掉这个分率」，一次以全部算、一次以剩下算，结果不同。';
    const rest1=T*(1-r1), ofAll=T*r1, ofRest=rest1*r1;
    hint='同一句话，换个单位1，答案就变';
    expr='看是「占全部」还是「占剩下」';
    uWhat='对照两种标准'; uVal='全部 '+fmt(T)+' ／ 剩下 '+fmt(rest1);
    const wFirst=ofAll/T*100, wSecond=ofRest/T*100, wTail=(rest1-ofRest)/T*100;
    bar.innerHTML=seg('u',wFirst,'占全部 '+fmt(ofAll))+seg('s2',wSecond,'占剩下 '+fmt(ofRest))+seg('rest',wTail,'余 '+fmt(rest1-ofRest));
    aLbl='占「全部」的量'; aVal=fmt(ofAll);
    bLbl='占「剩下」的量'; bVal=fmt(ofRest);
    rLbl='两者相差'; rVal=fmt(ofAll-ofRest);
    res=`同样是「用掉 ${f1.t}」：若以<b>全部 ${fmt(T)}</b>为单位1，是 ${fmt(T)}×${f1.t}＝<b>${fmt(ofAll)}</b>；若以<b>剩下 ${fmt(rest1)}</b>为单位1，是 ${fmt(rest1)}×${f1.t}＝<b>${fmt(ofRest)}</b>。标准不同，两者相差 <b>${fmt(ofAll-ofRest)}</b>——这就是要盯住单位1的原因。`;
  }
  $('#hint').textContent=hint; $('#expr').textContent=expr;
  $('#uWhat').textContent=uWhat; $('#uVal').textContent=uVal; $('#uExtra').innerHTML=uExtra;
  $('#sA').textContent=aVal; $('#sB').textContent=bVal; $('#sRest').textContent=rVal;
  $('#sAwrap').firstChild.textContent=aLbl; $('#sBwrap').firstChild.textContent=bLbl; $('#sRwrap').firstChild.textContent=rLbl;
  $('#result').innerHTML=res;
  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}
$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render()});
[cTot,cP1,cP2].forEach(el=>el.oninput=render);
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
