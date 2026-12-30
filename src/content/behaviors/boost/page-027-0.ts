// @ts-nocheck
// 页面行为模块：从 boost/equal-sum-expressions.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

  (() => {
    'use strict';
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const state = {mode:'compare', a:4, b:5, c:6, d:3};
    const defaults = {
      compare:{a:4,b:5,c:6,d:3},
      transfer:{a:4,b:5,c:2,d:0},
      missing:{a:3,b:8,c:0,d:0}
    };
    const clamp = (n,min,max) => Math.max(min,Math.min(max,n));

    function balanceView(leftText,rightText,leftTotal,rightTotal){
      const tilt = clamp((rightTotal-leftTotal)*1.7,-9,9);
      const sign = leftTotal === rightTotal ? '＝' : leftTotal > rightTotal ? '＞' : '＜';
      const note = leftTotal === rightTotal ? '两边一样重，天平水平' : leftTotal > rightTotal ? '左边更重，左盘下沉' : '右边更重，右盘下沉';
      return '<div class="balance-wrap"><div class="balance-scene"><div class="balance-post"></div><div class="beam" style="--tilt:'+tilt+'deg;--counter:'+(-tilt)+'deg"><div class="hanger left"><div class="pan"><strong>'+leftText+'</strong><span>总数 '+leftTotal+'</span></div></div><div class="hanger right"><div class="pan"><strong>'+rightText+'</strong><span>总数 '+rightTotal+'</span></div></div></div></div><div class="relation"><b>'+leftTotal+' '+sign+' '+rightTotal+'</b><br>'+note+'</div></div>';
    }
    function transferView(){
      const move = Math.min(state.c,state.b);
      const ra = state.a+move, rb = state.b-move, total = state.a+state.b;
      return '<div class="transfer-flow"><div class="equation-row"><div class="eq-card">'+state.a+'＋'+state.b+'</div><div class="same-sign">＝</div><div class="eq-card after">'+ra+'＋'+rb+'</div></div><div class="move-track">从第二个加数拿出 <b>'+move+'</b>，移给第一个加数<br>'+state.a+' 增加 '+move+'，'+state.b+' 同时减少 '+move+'</div><div class="equal-strip"><div>变换前：<strong>'+total+'</strong></div><div>变换后：<strong>'+total+'</strong></div></div></div>';
    }
    function missingView(){
      const known = Math.min(state.a,state.b), target = Math.max(state.a,state.b), gap = target-known;
      let blocks = '';
      for(let i=0;i<target;i++) blocks += '<span class="unit '+(i>=known?'gap':'')+'">'+(i<known?'已知':'?')+'</span>';
      return '<div class="missing-flow"><div class="target-card">'+known+'＋<mark>□</mark>＝'+target+'</div><div class="block-track">'+blocks+'</div><div class="brace">目标一共有 '+target+' 份，已经知道 '+known+' 份，缺口是 <strong>'+target+'－'+known+'＝'+gap+'</strong>。</div></div>';
    }
    function configure(){
      const compare = state.mode === 'compare', transfer = state.mode === 'transfer';
      $('#controlC').hidden = state.mode === 'missing';
      $('#controlD').hidden = !compare;
      $('#panelTitle').textContent = compare ? '直接比较两个和' : transfer ? '一增一减，和不变' : '补齐未知加数';
      $('#panelIntro').textContent = compare ? '调整四个加数，天平会根据左右总数自动倾斜。' : transfer ? '从第二个加数移出一些给第一个加数，观察总和是否变化。' : '调整已知数与目标和，看看还差多少份。';
      $('#stageTitle').textContent = compare ? '分别算出左右两边的和，再判断天平状态' : transfer ? '一个加数增加，另一个加数等量减少' : '把目标总数中尚未出现的部分补完整';
      $('#labelA').textContent = compare ? '左边第一个加数' : transfer ? '第一个加数' : '已知加数';
      $('#labelB').textContent = compare ? '左边第二个加数' : transfer ? '第二个加数' : '目标和';
      $('#labelC').textContent = transfer ? '向前移动几个' : '右边第一个加数';
      $('#labelD').textContent = '右边第二个加数';
      $('#valueA').min = 0; $('#valueA').max = 12;
      $('#valueB').min = state.mode === 'missing' ? Math.max(1,state.a) : 0; $('#valueB').max = state.mode === 'missing' ? 16 : 12;
      $('#valueC').min = 0; $('#valueC').max = transfer ? state.b : 12;
      $('#valueD').min = 0; $('#valueD').max = 12;
    }
    function render(){
      configure();
      $('#valueA').value=state.a; $('#valueB').value=state.b; $('#valueC').value=state.c; $('#valueD').value=state.d;
      $('#outA').textContent=state.a; $('#outB').textContent=state.b; $('#outC').textContent=state.c; $('#outD').textContent=state.d;
      if(state.mode === 'compare'){
        const left=state.a+state.b, right=state.c+state.d;
        $('#workCanvas').innerHTML=balanceView(state.a+'＋'+state.b,state.c+'＋'+state.d,left,right);
        $('#statLabelA').textContent='左边的和'; $('#statA').textContent=left;
        $('#statLabelB').textContent='右边的和'; $('#statB').textContent=right;
        const equal=left===right;
        $('#result').innerHTML='<strong>'+(equal?'天平平衡：两个和相等':'天平倾斜：两个和不相等')+'</strong>'+(equal?'虽然加数不完全一样，但左右总数量都是 '+left+'。':'左边是 '+left+'，右边是 '+right+'，相差 '+Math.abs(left-right)+'。');
        $('#formula').textContent=state.a+'＋'+state.b+' '+(equal?'＝':left>right?'＞':'＜')+' '+state.c+'＋'+state.d;
      }else if(state.mode === 'transfer'){
        state.c=Math.min(state.c,state.b); const ra=state.a+state.c, rb=state.b-state.c, total=state.a+state.b;
        $('#valueC').value=state.c; $('#outC').textContent=state.c; $('#workCanvas').innerHTML=transferView();
        $('#statLabelA').textContent='变换前'; $('#statA').textContent=total;
        $('#statLabelB').textContent='变换后'; $('#statB').textContent=ra+rb;
        $('#result').innerHTML='<strong>总和没有变</strong>第一个加数增加 '+state.c+'，第二个加数同时减少 '+state.c+'，两次变化正好抵消。';
        $('#formula').textContent=state.a+'＋'+state.b+'＝'+ra+'＋'+rb+'＝'+total;
      }else{
        if(state.b<state.a) state.b=state.a;
        $('#valueB').value=state.b; $('#outB').textContent=state.b; const gap=state.b-state.a;
        $('#workCanvas').innerHTML=missingView();
        $('#statLabelA').textContent='已有数量'; $('#statA').textContent=state.a;
        $('#statLabelB').textContent='还差数量'; $('#statB').textContent=gap;
        $('#result').innerHTML='<strong>用减法找到缺口</strong>目标和 '+state.b+' 减去已知加数 '+state.a+'，得到未知加数 '+gap+'。';
        $('#formula').textContent=state.a+'＋□＝'+state.b+'，□＝'+state.b+'－'+state.a+'＝'+gap;
      }
    }
    $$('.mode-tab').forEach(btn=>btn.addEventListener('click',()=>{
      state.mode=btn.dataset.mode; Object.assign(state,defaults[state.mode]);
      $$('.mode-tab').forEach(x=>{const on=x===btn;x.classList.toggle('active',on);x.setAttribute('aria-selected',String(on))});
      render();
    }));
    ['A','B','C','D'].forEach(k=>$('#value'+k).addEventListener('input',e=>{
      const key=k.toLowerCase(); state[key]=+e.target.value;
      if(state.mode==='missing'&&key==='a'&&state.b<state.a)state.b=state.a;
      render();
    }));
    $('#shuffle').addEventListener('click',()=>{
      if(state.mode==='compare'){
        state.a=Math.floor(Math.random()*10)+1; state.b=Math.floor(Math.random()*10)+1;
        const makeEqual=Math.random()>.42, total=state.a+state.b;
        state.c=Math.floor(Math.random()*Math.min(12,total+1)); state.d=makeEqual?total-state.c:Math.floor(Math.random()*11);
        if(state.d>12){state.c=total-12;state.d=12}
      }else if(state.mode==='transfer'){
        state.a=Math.floor(Math.random()*8)+2; state.b=Math.floor(Math.random()*8)+3; state.c=Math.floor(Math.random()*(state.b+1));
      }else{
        state.a=Math.floor(Math.random()*9)+1; state.b=state.a+Math.floor(Math.random()*8)+1;
      }
      render();
    });
    render();

    const practice={score:0,solved:new Set()};
    function updateScore(){$('#scoreValue').textContent=practice.score;[0,1,2].forEach(i=>$('#dot'+i).classList.toggle('done',practice.solved.has(i)))}
    function solve(i,msg){if(!practice.solved.has(i)){practice.solved.add(i);practice.score++;updateScore()}const q=$('.question[data-question="'+i+'"]'),f=$('#feedback'+i);f.textContent=msg;f.className='feedback ok';$('.next',q).classList.add('show')}
    function fail(i,msg){const f=$('#feedback'+i);f.textContent=msg;f.className='feedback bad'}
    $$('.choices').forEach(group=>$$('.choice',group).forEach(btn=>btn.addEventListener('click',()=>{
      const i=+group.closest('.question').dataset.question;if(practice.solved.has(i))return;
      if(btn.dataset.value===group.dataset.answer){
        btn.classList.add('correct');$$('.choice',group).forEach(x=>x.disabled=true);
        solve(i,i===0?'答对了：4＋5和6＋3都等于9。':'答对了：8增加2变成10，6减少2变成4，总和仍是14。');
      }else{btn.classList.add('wrong');btn.disabled=true;fail(i,i===0?'分别算一算左右两边的和。':'要让总和不变，一个加数增加多少，另一个就减少多少。')}
    })));
    function checkMissing(){
      if(practice.solved.has(1))return;const input=$('#missingAnswer');
      if(input.value!==''&&Number(input.value)===5){input.classList.add('correct');input.disabled=true;$('#checkMissing').disabled=true;solve(1,'答对了：12－7＝5，所以方框里填5。')}
      else{input.classList.add('wrong');fail(1,input.value===''?'先填一个数字。':'从目标和12里减去已知加数7。')}
    }
    $('#checkMissing').addEventListener('click',checkMissing);$('#missingAnswer').addEventListener('keydown',e=>{if(e.key==='Enter')checkMissing()});
    function show(target){$$('.question').forEach(q=>q.classList.remove('active'));if(target==='done')$('#completion').classList.add('active');else{$('#completion').classList.remove('active');$('.question[data-question="'+target+'"]').classList.add('active')}}
    $$('.next').forEach(btn=>btn.addEventListener('click',()=>show(btn.dataset.next)));
    function resetPractice(){
      practice.score=0;practice.solved.clear();$$('.choice').forEach(x=>{x.disabled=false;x.classList.remove('correct','wrong')});$$('.feedback').forEach(x=>{x.textContent='';x.className='feedback'});$$('.next').forEach(x=>x.classList.remove('show'));
      const input=$('#missingAnswer');input.value='';input.disabled=false;input.className='answer';$('#checkMissing').disabled=false;show(0);updateScore();
    }
    $('#resetPractice').addEventListener('click',resetPractice);updateScore();
  })();
  
// <<<PAGE_BEHAVIOR_END>>>
}
