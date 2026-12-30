// @ts-nocheck
// 页面行为模块：从 boost/fill-operation-signs.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

  (() => {
    'use strict';
    const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
    const symbols=['+','-','×','÷'];
    const state={mode:'addsub',a:9,b:4,c:3,d:13,selected:''};
    const presets={addsub:{a:9,b:4,c:3,d:13},four:{a:18,b:3,c:4,d:6},double:{a:2,b:3,c:4,d:14}};
    const fmt=n=>Number.isInteger(n)?String(n):Number(n.toFixed(2)).toString();
    function calc2(a,op,b){if(op==='+')return a+b;if(op==='-')return a-b;if(op==='×')return a*b;return b===0?NaN:a/b}
    function high(op){return op==='×'||op==='÷'}
    function calc3(a,op1,b,op2,c){
      if(!high(op1)&&high(op2))return calc2(a,op1,calc2(b,op2,c));
      return calc2(calc2(a,op1,b),op2,c);
    }
    function candidates(){
      if(state.mode==='double'){
        const list=[];symbols.forEach(op1=>symbols.forEach(op2=>list.push({key:op1+op2,label:op1+' '+op2,value:calc3(state.a,op1,state.b,op2,state.c),formula:state.a+op1+state.b+op2+state.c})));return list;
      }
      return (state.mode==='addsub'?symbols.slice(0,2):symbols).map(op=>({key:op,label:op,value:calc2(state.a,op,state.b),formula:state.a+op+state.b}));
    }
    function target(){return state.mode==='double'?state.d:state.c}
    function routeMessage(item,t){
      if(!item)return '<strong>选择一条候选路线</strong>点击符号卡片，查看它怎样计算并与目标比较。';
      const diff=item.value-t, relation=Math.abs(diff)<1e-9?'正好命中目标':diff>0?'比目标大 '+fmt(diff):'比目标小 '+fmt(-diff);
      let order='';
      if(state.mode==='double'){
        const ops=item.key.split('');
        order=high(ops[1])&&!high(ops[0])?'先算 '+state.b+ops[1]+state.c+'，再算前面的 '+ops[0]+'。':'同级或前一个优先，按从左到右计算。';
      }
      return '<strong>'+item.formula+'＝'+fmt(item.value)+'，'+relation+'</strong>'+order;
    }
    function render(){
      const double=state.mode==='double', addsub=state.mode==='addsub', t=target(), list=candidates(), hits=list.filter(x=>Number.isFinite(x.value)&&Math.abs(x.value-t)<1e-9);
      $('#controlD').hidden=!double;$('#controlC').hidden=false;
      $('#labelA').textContent='第一个数';$('#labelB').textContent='第二个数';$('#labelC').textContent=double?'第三个数':'目标数';$('#labelD').textContent='目标数';
      $('#panelTitle').textContent=addsub?'加减符号初判':double?'双符号全路线搜索':'加减乘除全搜索';
      $('#panelIntro').textContent=addsub?'改变两个数和目标数，候选符号会逐一试算。':double?'自动列出16种符号组合，并按正确顺序计算。':'让加减乘除全部试算，再根据结果筛选。';
      $('#stageTitle').textContent=addsub?'比较目标大小，只检查加法和减法':double?'列出16条路线，乘除优先、同级从左到右':'四种运算逐一试算，不重复也不遗漏';
      $('#valueC').min=double?1:0;$('#valueC').max=double?12:(state.mode==='four'?200:40);$('#valueD').min=0;$('#valueD').max=80;
      $('#valueA').value=state.a;$('#valueB').value=state.b;$('#valueC').value=state.c;$('#valueD').value=state.d;
      $('#outA').textContent=state.a;$('#outB').textContent=state.b;$('#outC').textContent=state.c;$('#outD').textContent=state.d;
      const blank=double?'□ '+state.b+' □':'□';
      let cards='';
      list.forEach(item=>{
        const hit=Number.isFinite(item.value)&&Math.abs(item.value-t)<1e-9, selected=item.key===state.selected;
        cards+='<button class="candidate '+(hit?'hit ':'')+(selected?'selected':'')+'" data-key="'+item.key+'"><span class="op">'+item.label+'</span><span class="calc">'+item.formula+'</span><span class="value">＝ '+(Number.isFinite(item.value)?fmt(item.value):'无意义')+'</span></button>';
      });
      const chosen=list.find(x=>x.key===state.selected), direction=t>Math.max(state.a,state.b)?'目标较大，优先检查加法或乘法。':t<state.a?'目标较小，优先检查减法或除法。':'目标与原数接近，要靠完整试算确认。';
      $('#workCanvas').innerHTML='<div class="task-board"><div class="target-eq"><span>'+state.a+'</span><span class="blank">'+blank+'</span><span>'+(double?state.c:state.b)+'</span><b>＝</b><span>'+t+'</span></div><div class="route-hint"><b>方向提示</b>'+direction+'</div><div class="candidate-grid">'+cards+'</div><div class="route-detail '+(chosen?(Math.abs(chosen.value-t)<1e-9?'good':'bad'):'')+'" id="routeDetail">'+routeMessage(chosen,t)+'</div></div>';
      $$('.candidate',$('#workCanvas')).forEach(btn=>btn.addEventListener('click',()=>{state.selected=btn.dataset.key;render()}));
      $('#statLabelA').textContent='候选路线';$('#statA').textContent=list.length;$('#statLabelB').textContent='命中路线';$('#statB').textContent=hits.length;
      $('#result').innerHTML=hits.length?'<strong>发现 '+hits.length+' 条可通行路线</strong>'+hits.map(x=>x.formula+'＝'+fmt(x.value)).join('；')+'。':'<strong>目前没有路线命中</strong>可以调整目标数，或检查这组数字是否本来就没有整数解。';
      $('#formula').textContent=hits.length?'可填：'+hits.map(x=>x.key.split('').join('、')).join('；'):'四则试算完毕：无解';
    }
    $$('.mode-tab').forEach(btn=>btn.addEventListener('click',()=>{
      state.mode=btn.dataset.mode;Object.assign(state,presets[state.mode]);state.selected='';
      $$('.mode-tab').forEach(x=>{const on=x===btn;x.classList.toggle('active',on);x.setAttribute('aria-selected',String(on))});render();
    }));
    ['A','B','C','D'].forEach(k=>$('#value'+k).addEventListener('input',e=>{state[k.toLowerCase()]=+e.target.value;state.selected='';render()}));
    function randomInt(min,max){return Math.floor(Math.random()*(max-min+1))+min}
    $('#shuffle').addEventListener('click',()=>{
      if(state.mode==='addsub'){state.a=randomInt(3,16);state.b=randomInt(1,Math.min(10,state.a));state.c=Math.random()>.5?state.a+state.b:state.a-state.b}
      else if(state.mode==='four'){
        state.a=randomInt(4,18);state.b=randomInt(1,9);const op=symbols[randomInt(0,3)];
        if(op==='÷')state.a=state.b*randomInt(2,8);state.c=calc2(state.a,op,state.b);
      }else{
        let tries=0,value;do{state.a=randomInt(1,9);state.b=randomInt(1,9);state.c=randomInt(1,9);const o1=symbols[randomInt(0,3)],o2=symbols[randomInt(0,3)];value=calc3(state.a,o1,state.b,o2,state.c);tries++}while((!Number.isInteger(value)||!Number.isFinite(value)||value<0||value>80)&&tries<50);state.d=Math.max(0,Math.round(value));
      }
      state.selected='';render();
    });
    render();

    const practice={score:0,solved:new Set()};
    function updateScore(){$('#scoreValue').textContent=practice.score;[0,1,2].forEach(i=>$('#dot'+i).classList.toggle('done',practice.solved.has(i)))}
    function solve(i,msg){if(!practice.solved.has(i)){practice.solved.add(i);practice.score++;updateScore()}const q=$('.question[data-question="'+i+'"]'),f=$('#feedback'+i);f.textContent=msg;f.className='feedback ok';$('.next',q).classList.add('show')}
    function fail(i,msg){const f=$('#feedback'+i);f.textContent=msg;f.className='feedback bad'}
    $$('.choices').forEach(group=>$$('.choice',group).forEach(btn=>btn.addEventListener('click',()=>{
      const i=+group.closest('.question').dataset.question;if(practice.solved.has(i))return;
      if(btn.dataset.value===group.dataset.answer){btn.classList.add('correct');$$('.choice',group).forEach(x=>x.disabled=true);const msg=i===0?'答对了：目标7比3和4都大，3＋4正好等于7。':i===1?'答对了：18平均分成3份，每份是6，所以填除号。':'答对了：先算3×4＝12，再算2＋12＝14。';solve(i,msg)}
      else{btn.classList.add('wrong');btn.disabled=true;const msg=i===0?'先看目标7需要变大，再把算式完整算一遍。':i===1?'结果从18变成6，想一想是相差关系还是平均分关系。':'乘法要先算，分别算完三个式子再比较。';fail(i,msg)}
    })));
    function show(target){$$('.question').forEach(q=>q.classList.remove('active'));if(target==='done')$('#completion').classList.add('active');else{$('#completion').classList.remove('active');$('.question[data-question="'+target+'"]').classList.add('active')}}
    $$('.next').forEach(btn=>btn.addEventListener('click',()=>show(btn.dataset.next)));
    function resetPractice(){practice.score=0;practice.solved.clear();$$('.choice').forEach(x=>{x.disabled=false;x.classList.remove('correct','wrong')});$$('.feedback').forEach(x=>{x.textContent='';x.className='feedback'});$$('.next').forEach(x=>x.classList.remove('show'));show(0);updateScore()}
    $('#resetPractice').addEventListener('click',resetPractice);updateScore();
  })();
  
// <<<PAGE_BEHAVIOR_END>>>
}
