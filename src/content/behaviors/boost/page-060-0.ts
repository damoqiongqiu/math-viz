// @ts-nocheck
// 页面行为模块：从 boost/picture-equations.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

  (()=>{
    'use strict';
    const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
    const piece=(type,label='')=>`<span class="piece ${type} sm" role="img" aria-label="${label||type}">${type==='berry'?'🍓':type==='pine'?'🍍':''}</span>`;
    const sign=x=>`<span>${x}</span>`;
    let caseIndex=0,stepIndex=0,values={};
    function random(min,max,avoid){let n;do n=Math.floor(Math.random()*(max-min+1))+min;while(n===avoid);return n}
    function makeValues(index){
      if(index===0){const circle=random(2,7),triangle=random(3,9,circle);return{circle,triangle}}
      if(index===1){const triangle=random(2,7),star=random(2,7,triangle);return{triangle,star}}
      const pine=random(1,4),berry=random(6,10);return{berry,pine};
    }
    function equation(parts,result){return `<div class="clue-row" data-no="${parts.no}">${parts.items.map(x=>x.type?piece(x.type,x.label):sign(x)).join('')}<span>＝ ${result}</span></div>`}
    function puzzleData(){
      if(caseIndex===0){const {circle:c,triangle:t}=values;return{
        intro:'先处理只有圆形的第一行，再把圆形的值代入第二行。',
        clues:[equation({no:'A1',items:[{type:'circle',label:'圆形'},'＋',{type:'circle',label:'圆形'}]},2*c),equation({no:'A2',items:[{type:'triangle',label:'三角形'},'＋',{type:'circle',label:'圆形'}]},t+c)],
        note:'第一行只出现圆形，是信息最少、最容易落笔的线索。',
        steps:[['锁定起点',`两个圆形是 ${2*c}，所以一个圆形是 ${2*c}÷2＝${c}。`],['代入第二行',`把圆形换成 ${c}：三角形＋${c}＝${t+c}，所以三角形＝${t}。`],['回原题核验',`${c}＋${c}＝${2*c}，${t}＋${c}＝${t+c}；两行都成立。`]],
        answers:[[piece('circle','圆形'),c],[piece('triangle','三角形'),t]]};}
      if(caseIndex===1){const {triangle:t,star:s}=values,a=2*t+s,b=2*t+2*s;return{
        intro:'两行拥有相同的两个三角形和一个星星，先圈出共同部分。',
        clues:[equation({no:'B1',items:[{type:'triangle'},'＋',{type:'triangle'},'＋',{type:'star'}]},a),equation({no:'B2',items:[{type:'triangle'},'＋',{type:'triangle'},'＋',{type:'star'},'＋',{type:'star'}]},b)],
        note:`第二行比第一行恰好多一个星星，结果也多 ${b}－${a}。`,
        steps:[['比较两行',`共同的“两三角＋一星星”同时消去，只剩一个星星。`],['求出星星',`星星＝${b}－${a}＝${s}。`],['代回第一行',`两个三角形＝${a}－${s}＝${2*t}，所以三角形＝${t}。`]],
        answers:[[piece('star','星星'),s],[piece('triangle','三角形'),t]]};}
      const {berry:b,pine:p}=values,sum=b+p,diff=b-p;return{
        intro:'一行是差、一行是和；把两行合起来，菠萝会一减一加刚好消失。',
        clues:[equation({no:'C1',items:[{type:'berry',label:'草莓'},'－',{type:'pine',label:'菠萝'}]},diff),equation({no:'C2',items:[{type:'berry',label:'草莓'},'＋',{type:'pine',label:'菠萝'}]},sum)],
        note:'两行相加时，－菠萝和＋菠萝互相抵消，留下两个草莓。',
        steps:[['两行相加',`两个草莓＝${diff}＋${sum}＝${2*b}。`],['求出草莓',`草莓＝${2*b}÷2＝${b}。`],['代回求菠萝',`菠萝＝${sum}－${b}＝${p}；再验 ${b}－${p}＝${diff}。`]],
        answers:[[piece('berry','草莓'),b],[piece('pine','菠萝'),p]]};
    }
    function renderCase(){
      const data=puzzleData();
      $('#caseIntro').textContent=data.intro;$('#clueStack').innerHTML=data.clues.join('');$('#relationNote').textContent=data.note;
      $('#reasoning').innerHTML=data.steps.map((x,i)=>`<div class="reason-step ${i<stepIndex?'revealed':''}"><b>${i+1}</b><strong>${x[0]}</strong><p>${x[1]}</p></div>`).join('');
      $('#answerStrip').innerHTML=data.answers.map(x=>`<div class="answer-tag ${stepIndex>=data.steps.length?'show':''}">${x[0]}<span>＝ ${x[1]}</span></div>`).join('');
      $$('.clue-row').forEach((el,i)=>el.classList.toggle('used',stepIndex>i-1&&stepIndex>0));
      const done=stepIndex>=data.steps.length,btn=$('#nextClue');btn.disabled=done;btn.textContent=done?'推理完成 ✓':`公开第 ${stepIndex+1} 步`;
      $('#progressLabel').textContent=`${stepIndex} / ${data.steps.length} 步已公开`;
    }
    $$('.case-tab').forEach(btn=>btn.addEventListener('click',()=>{caseIndex=+btn.dataset.case;stepIndex=0;values=makeValues(caseIndex);$$('.case-tab').forEach(x=>{const on=x===btn;x.classList.toggle('active',on);x.setAttribute('aria-selected',String(on))});renderCase()}));
    $('#nextClue').addEventListener('click',()=>{if(stepIndex<3){stepIndex++;renderCase()}});
    $('#shuffle').addEventListener('click',()=>{values=makeValues(caseIndex);stepIndex=0;renderCase()});
    values=makeValues(0);renderCase();

    const practice={score:0,solved:new Set()};
    function updateScore(){$('#scoreValue').textContent=practice.score;[0,1,2].forEach(i=>$('#dot'+i).classList.toggle('done',practice.solved.has(i)))}
    function solve(i,msg){if(!practice.solved.has(i)){practice.solved.add(i);practice.score++;updateScore()}const q=$(`.question[data-question="${i}"]`),f=$('#feedback'+i);f.textContent=msg;f.className='feedback ok';$('.next',q).classList.add('show')}
    function fail(i,msg){const f=$('#feedback'+i);f.textContent=msg;f.className='feedback bad'}
    function checkCircle(){if(practice.solved.has(0))return;const a=$('#circleAnswer');if(+a.value===6){a.classList.add('correct');a.disabled=true;$('#checkCircle').disabled=true;solve(0,'答对了：18 ÷ 3＝6。')}else{a.classList.add('wrong');fail(0,a.value===''?'先填一个数字。':'三个相同圆形平均分 18，不是用 18 减 3。')}}
    $('#checkCircle').addEventListener('click',checkCircle);$('#circleAnswer').addEventListener('keydown',e=>{if(e.key==='Enter')checkCircle()});
    $$('.choices').forEach(group=>$$('.choice',group).forEach(btn=>btn.addEventListener('click',()=>{const q=group.closest('.question'),i=+q.dataset.question;if(practice.solved.has(i))return;if(btn.dataset.value===group.dataset.answer){btn.classList.add('correct');$$('.choice',group).forEach(x=>x.disabled=true);solve(i,'答对了：第二行比第一行只多一个星星，18－13＝5。')}else{btn.classList.add('wrong');btn.disabled=true;fail(i,'先圈出两行完全相同的部分，再看结果相差多少。')}})));
    function checkFruit(){if(practice.solved.has(2))return;const b=$('#berryAnswer'),p=$('#pineAnswer');if(+b.value===9&&+p.value===4){b.classList.add('correct');p.classList.add('correct');b.disabled=p.disabled=true;$('#checkFruit').disabled=true;solve(2,'答对了：两行相加得两个草莓＝18，所以草莓＝9、菠萝＝4。')}else{b.classList.add('wrong');p.classList.add('wrong');fail(2,!b.value||!p.value?'两个空都要填写。':'把两行相加，＋菠萝和－菠萝会互相抵消。')}}
    $('#checkFruit').addEventListener('click',checkFruit);['berryAnswer','pineAnswer'].forEach(id=>$('#'+id).addEventListener('keydown',e=>{if(e.key==='Enter')checkFruit()}));
    function show(target){$$('.question').forEach(q=>q.classList.remove('active'));if(target==='done')$('#completion').classList.add('active');else{$('#completion').classList.remove('active');$(`.question[data-question="${target}"]`).classList.add('active')}}
    $$('.next').forEach(btn=>btn.addEventListener('click',()=>show(btn.dataset.next)));
    function resetPractice(){practice.score=0;practice.solved.clear();$$('.choice').forEach(x=>{x.disabled=false;x.classList.remove('correct','wrong')});$$('.feedback').forEach(x=>{x.textContent='';x.className='feedback'});$$('.next').forEach(x=>x.classList.remove('show'));['circleAnswer','berryAnswer','pineAnswer'].forEach(id=>{const x=$('#'+id);x.value='';x.disabled=false;x.className='answer'});['checkCircle','checkFruit'].forEach(id=>$('#'+id).disabled=false);show(0);updateScore()}
    $('#resetPractice').addEventListener('click',resetPractice);updateScore();
  })();
  
// <<<PAGE_BEHAVIOR_END>>>
}
