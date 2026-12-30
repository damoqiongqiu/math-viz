// @ts-nocheck
// 页面行为模块：从 boost/business-math.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(function(){
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  const fmt=n=>{const r=Math.round(n*100)/100;return String(r)};
  const yuan=n=>'￥'+fmt(n);
  let mode='markup';
  const rCost=$('#rCost'),rMarkup=$('#rMarkup'),rList=$('#rList'),rDiscount=$('#rDiscount'),rPrice=$('#rPrice');

  const fields={
    markup:['ctlCost','ctlMarkup'],
    discount:['ctlList','ctlDiscount'],
    margin:['ctlCost','ctlPrice']
  };
  const allCtl=['ctlCost','ctlMarkup','ctlList','ctlDiscount','ctlPrice'];

  function showFields(){
    allCtl.forEach(id=>$('#'+id).classList.add('hidefield'));
    fields[mode].forEach(id=>$('#'+id).classList.remove('hidefield'));
  }

  function segWidths(a,b){
    const total=Math.max(a+b,0.0001);
    return [100*a/total,100*b/total];
  }

  function render(){
    $('#oCost').value=rCost.value;
    $('#oMarkup').value=rMarkup.value;
    $('#oList').value=rList.value;
    $('#oDiscount').value=(+rDiscount.value).toFixed(1);
    $('#oPrice').value=rPrice.value;

    const lab1=$('#lab1'),lab2=$('#lab2'),amt1=$('#amt1'),amt2=$('#amt2');
    const seg1=$('#seg1'),seg2=$('#seg2'),segProfit=$('#segProfit');

    if(mode==='markup'){
      const cost=+rCost.value, rate=+rMarkup.value/100;
      const price=cost*(1+rate), profit=price-cost;
      $('#hint').textContent='成本加价后得到售价';
      $('#given').textContent=fmt(cost)+'×(1+'+fmt(+rMarkup.value)+'%)';
      lab1.textContent='售价'; amt1.textContent=yuan(price);
      const w=segWidths(cost,profit);
      seg1.className='seg1 fill-cost'; seg1.style.width=w[0]+'%';
      seg2.className='seg2 fill-profit'; seg2.style.left=w[0]+'%'; seg2.style.width=w[1]+'%'; seg2.style.display='block';
      lab2.textContent='利润'; amt2.textContent=yuan(profit);
      const maxRef=cost*2.2;
      segProfit.className='fill-profit';
      segProfit.style.width=Math.min(100,100*profit/Math.max(maxRef,0.0001))+'%';
      $('#result').innerHTML='<span class="eqline">'+fmt(cost)+' × '+fmt(1+rate)+' = '+fmt(price)+' 元</span><br>加价率 '+fmt(+rMarkup.value)+'%，售价 <b>'+yuan(price)+'</b>，利润 <b>'+yuan(profit)+'</b>。';
    }
    else if(mode==='discount'){
      const list=+rList.value, disc=+rDiscount.value/10;
      const price=list*disc, cut=list-price;
      $('#hint').textContent='标价乘折扣得到售价';
      $('#given').textContent=fmt(list)+'×'+fmt(disc);
      lab1.textContent='标价'; amt1.textContent=yuan(list);
      const w=segWidths(price,cut);
      seg1.className='seg1 fill-price'; seg1.style.width=w[0]+'%';
      seg2.className='seg2 fill-cost'; seg2.style.left=w[0]+'%'; seg2.style.width=w[1]+'%'; seg2.style.display='block';
      lab2.textContent='优惠'; amt2.textContent=yuan(cut);
      segProfit.className='fill-cost';
      segProfit.style.width=Math.min(100,100*cut/Math.max(list,0.0001))+'%';
      $('#result').innerHTML='<span class="eqline">'+fmt(list)+' × '+fmt(disc)+' = '+fmt(price)+' 元</span><br>打 '+fmt(+rDiscount.value)+' 折，售价 <b>'+yuan(price)+'</b>，比标价便宜 <b>'+yuan(cut)+'</b>。';
    }
    else{
      const cost=+rCost.value, price=+rPrice.value;
      const profit=price-cost;
      const marginPct=cost>0?100*profit/cost:0;
      $('#hint').textContent='售价减成本再除以成本';
      $('#given').textContent='('+fmt(price)+'−'+fmt(cost)+')÷'+fmt(cost);
      lab1.textContent='售价'; amt1.textContent=yuan(price);
      const posProfit=Math.max(profit,0);
      const w=segWidths(cost,posProfit);
      seg1.className='seg1 fill-cost'; seg1.style.width=w[0]+'%';
      seg2.className='seg2 fill-profit'; seg2.style.left=w[0]+'%'; seg2.style.width=w[1]+'%';
      seg2.style.display=profit>0?'block':'none';
      lab2.textContent=profit<0?'亏损':'利润'; amt2.textContent=yuan(profit);
      segProfit.className=profit<0?'fill-cost':'fill-profit';
      segProfit.style.width=Math.min(100,100*Math.abs(profit)/Math.max(cost,0.0001))+'%';
      const sign=profit<0?'亏损':'利润';
      $('#result').innerHTML='<span class="eqline">('+fmt(price)+' − '+fmt(cost)+') ÷ '+fmt(cost)+' = '+fmt(marginPct)+'%</span><br>'+sign+' <b>'+yuan(Math.abs(profit))+'</b>，利润率 <b>'+fmt(marginPct)+'%</b>。';
    }

    $$('.tab').forEach(x=>x.classList.toggle('active',x.dataset.mode===mode));
  }

  $$('.tab').forEach(x=>x.onclick=()=>{mode=x.dataset.mode;showFields();render();});
  [rCost,rMarkup,rList,rDiscount,rPrice].forEach(x=>x.oninput=render);

  const solved=new Set();
  $$('.question').forEach((q,i)=>{
    const btn=q.querySelector('button'),input=q.querySelector('input'),f=q.querySelector('.feedback');
    f.setAttribute('data-init',f.textContent);
    const target=parseFloat(q.dataset.answer),tol=parseFloat(q.dataset.tol||'0.01');
    btn.onclick=()=>{
      const raw=input.value.trim();
      if(raw===''){q.classList.remove('correct','wrong');f.textContent='请先在框里填入一个数字，再结账判断。';solved.delete(i);$('#score').textContent=solved.size;return;}
      const v=parseFloat(raw);
      if(!isNaN(v)&&Math.abs(v-target)<=tol){
        q.classList.add('correct');q.classList.remove('wrong');
        f.textContent='正确！收银通过，答案是 '+fmt(target)+'。';
        solved.add(i);
      }else{
        q.classList.add('wrong');q.classList.remove('correct');
        f.textContent='再想想～ 记得成本、售价、折扣的关系，重新算一次。';
        solved.delete(i);
      }
      $('#score').textContent=solved.size;
    };
  });
  $('#resetQuiz').onclick=()=>{
    solved.clear();$('#score').textContent='0';
    $$('.question').forEach(q=>{q.classList.remove('correct','wrong');q.querySelector('input').value='';const f=q.querySelector('.feedback');f.textContent=f.getAttribute('data-init');});
  };

  showFields();
  render();
})();

// <<<PAGE_BEHAVIOR_END>>>
}
