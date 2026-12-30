// @ts-nocheck
// 页面行为模块：从 boost/coloring-problems.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
let mode='count';

/* ---- hero static board 8x8 ---- */
(function(){
  const g=$('#heroBoard'),u=200/8;
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const e=document.createElementNS(NS,'rect');
    e.setAttribute('x',c*u);e.setAttribute('y',r*u);
    e.setAttribute('width',u);e.setAttribute('height',u);
    e.setAttribute('fill',(r+c)%2===0?'#e7dcc2':'#3a342b');
    g.appendChild(e);
  }
})();

/* ---- interactive lab ---- */
const cN=$('#cN'),cR=$('#cR');
const gBoard=$('#gBoard'),gAux=$('#gAux');
const VB=320,PAD=8;
function clearG(g){while(g.firstChild)g.removeChild(g.firstChild);}
function el(g,tag,attrs){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);g.appendChild(e);return e;}
function fmt(n){return Number.isInteger(n)?String(n):n.toFixed(2).replace(/\.?0+$/,'');}

// a cell is a "black square" when (r+c) even -> matches four corners being black
const isDark=(r,c)=>((r+c)%2===0);

function render(){
  const n=+cN.value;
  cR.max=n;
  let selR=Math.min(+cR.value,n);
  if(+cR.value>n){cR.value=n;selR=n;}
  $('#oN').value=n; $('#oR').value=selR;
  clearG(gBoard);clearG(gAux);
  const u=(VB-PAD*2)/n, OX=PAD, OY=PAD;
  const gx=c=>OX+c*u, gy=r=>OY+r*u;

  // counts of black squares
  let dark=0;
  for(let r=0;r<n;r++)for(let c=0;c<n;c++) if(isDark(r,c)) dark++;
  const light=n*n-dark;

  // base board (all modes)
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){
    el(gBoard,'rect',{x:gx(c),y:gy(r),width:u,height:u,class:isDark(r,c)?'cellD':'cellL'});
  }

  let hint,expr,res,s1=dark,s2=light,s3;

  if(mode==='count'){
    hint='黑白计数：数一数 n×n 里两色各几格';
    expr=`${n}×${n} ＝ ${n*n}`;
    s3='黑白计数';
    if(n%2===0){
      res=`${n} 是偶数，${n}×${n}＝<b>${n*n}</b> 格，黑白正好平分：黑 <b>${dark}</b> 格、白 <b>${light}</b> 格，各占一半。`;
    }else{
      res=`${n} 是奇数，共 <b>${n*n}</b> 格。四角同为黑色，黑格比白格多 1：黑 <b>${dark}</b> 格、白 <b>${light}</b> 格。`;
    }
  }
  else if(mode==='neighbor'){
    const rr=selR-1, cc=Math.min(Math.floor(n/2),n-1);
    el(gAux,'rect',{x:gx(cc),y:gy(rr),width:u,height:u,class:'cellHi'});
    const nbs=[[rr-1,cc],[rr+1,cc],[rr,cc-1],[rr,cc+1]].filter(([r,c])=>r>=0&&r<n&&c>=0&&c<n);
    nbs.forEach(([r,c])=>el(gAux,'rect',{x:gx(c),y:gy(r),width:u,height:u,class:'cellNb'}));
    const selColor=isDark(rr,cc)?'黑':'白';
    const nbColor=isDark(rr,cc)?'白':'黑';
    hint='相邻异色：金色格的邻居为何都是另一色';
    expr=`选中格：${selColor} · 邻居：${nbColor}`;
    s3='相邻异色';
    res=`选中的这一格是 <b>${selColor}色</b>；它上下左右的 <b>${nbs.length}</b> 个邻居，全都是 <b>${nbColor}色</b>。走一步颜色必翻转，所以相邻格永远不同色。`;
  }
  else{ // domino: remove two opposite corners
    const c1=[0,0], c2=[n-1,n-1];
    const sameColour = isDark(c1[0],c1[1])===isDark(c2[0],c2[1]);
    [c1,c2].forEach(([r,c])=>{
      el(gAux,'rect',{x:gx(c)+2,y:gy(r)+2,width:u-4,height:u-4,class:'cellGone'});
      el(gAux,'line',{x1:gx(c)+3,y1:gy(r)+3,x2:gx(c)+u-3,y2:gy(r)+u-3,stroke:'#8f2f34','stroke-width':2.2});
      el(gAux,'line',{x1:gx(c)+u-3,y1:gy(r)+3,x2:gx(c)+3,y2:gy(r)+u-3,stroke:'#8f2f34','stroke-width':2.2});
    });
    // demo domino covering a black+white pair
    const dr=(n>=2)?1:0, dc=0;
    if(n>=2){
      el(gAux,'rect',{x:gx(dc)+3,y:gy(dr)+3,width:u*2-6,height:u-6,class:'domino'});
    }
    const remDark = dark - (isDark(c1[0],c1[1])?1:0) - (isDark(c2[0],c2[1])?1:0);
    const remLight = light - (isDark(c1[0],c1[1])?0:1) - (isDark(c2[0],c2[1])?0:1);
    s1=remDark; s2=remLight;
    hint='多米诺覆盖：去掉两个对角还能铺满吗';
    expr=`剩 黑 ${remDark} · 白 ${remLight}`;
    s3='多米诺证明';
    const cornerColour=isDark(0,0)?'黑':'白';
    if(sameColour){
      res=`去掉左上、右下两个对角，它们同为 <b>${cornerColour}色</b>。棋盘只剩 黑 <b>${remDark}</b> 、白 <b>${remLight}</b>，两色相差 2。而每张 1×2 骨牌必盖一黑一白，颜色数不等就<b>永远铺不满</b>。`;
    }else{
      res=`此时左上、右下两角颜色不同，去掉后黑白仍相等（黑 <b>${remDark}</b> 、白 <b>${remLight}</b>），骨牌有可能铺满。经典难题特意去掉<b>同色</b>的两角，才制造出不可能。`;
    }
  }

  $('#hint').textContent=hint; $('#expr').textContent=expr;
  $('#s1').textContent=fmt(s1); $('#s2').textContent=fmt(s2); $('#s3').textContent=s3;
  $('#result').innerHTML=res;

  const cnote=$('#cnote');
  if(mode==='neighbor') cnote.textContent='「相邻异色」模式：拖上面这条滑块选一行，看那一格四周的邻居为何都是另一种颜色。';
  else if(mode==='domino') cnote.textContent='「多米诺覆盖」模式：左上、右下两角被划去，绿框是一张 1×2 骨牌，它总盖住一黑一白。';
  else cnote.textContent='「黑白计数」模式：拖动边长 n，看黑白格数如何随奇偶变化。';

  $$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.mode===mode));
}

$$('.tab').forEach(t=>t.onclick=()=>{mode=t.dataset.mode;render();});
[cN,cR].forEach(e=>e.oninput=render);

/* ---- quiz ---- */
let solved=new Set();
$$('.question').forEach((q,i)=>{
  const btn=q.querySelector('button'),inp=q.querySelector('input'),fb=q.querySelector('.feedback');
  const target=+q.dataset.answer,tol=+q.dataset.tol; fb.dataset.tip=fb.textContent;
  const check=()=>{
    const v=parseFloat(inp.value);
    if(isNaN(v)){q.classList.remove('correct');q.classList.add('wrong');fb.textContent='先填一个数再判断哦。';solved.delete(i);}
    else if(Math.abs(v-target)<=tol){q.classList.add('correct');q.classList.remove('wrong');fb.textContent='答对了！'+q.querySelector('h3').textContent+' → '+target+' 个';solved.add(i);}
    else{q.classList.add('wrong');q.classList.remove('correct');fb.textContent='再想想：'+fb.dataset.tip;solved.delete(i);}
    $('#score').textContent=solved.size;
  };
  btn.onclick=check; inp.addEventListener('keydown',e=>{if(e.key==='Enter')check();});
});
$('#resetQuiz').onclick=()=>{solved.clear();$('#score').textContent=0;$$('.question').forEach(q=>{q.classList.remove('correct','wrong');q.querySelector('input').value='';const fb=q.querySelector('.feedback');fb.textContent=fb.dataset.tip;});};

render();

// <<<PAGE_BEHAVIOR_END>>>
}
