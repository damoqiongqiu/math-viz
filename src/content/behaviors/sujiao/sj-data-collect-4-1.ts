// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-data-collect-4.html 的原始内联脚本 #1 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";
const $=id=>document.getElementById(id),SL=window.SujiaoLesson;
const records=["cat","dog","cat","rabbit","dog","cat","dog","cat","rabbit","dog"],meta={cat:{icon:"🐱",name:"猫"},dog:{icon:"🐶",name:"狗"},rabbit:{icon:"🐰",name:"兔"}};
let selected=null,placed=new Set(),counts={cat:0,dog:0,rabbit:0},lastDrop=null,celebrated=false,booted=false;
function say(text,kind,anchor,extra){const el=$('stageMessage');if(!el)return;const opts=extra||{};if(SL&&SL.feedback){SL.feedback(el,text,kind,{anchor:anchor||null,animate:booted,bubble:booted&&opts.bubble!==false,force:booted,banner:opts.banner,sound:booted?opts.sound:null});}else{el.className=`stage-message ${kind==='ok'?'success':kind==='bad'?'is-bad':'is-info'}`;el.textContent=text;}booted=true;}
function render(){const done=placed.size===records.length;$('dataPool').innerHTML=records.map((type,i)=>`<button type="button" class="data-card ${selected===i?"selected":""} ${placed.has(i)?"placed":""}" data-record="${i}" aria-label="${meta[type].name}">${meta[type].icon}</button>`).join("");$('tallyBoard').style.setProperty('--cols',3);$('tallyBoard').innerHTML=Object.entries(meta).map(([key,item])=>`<button type="button" class="tally-bin" data-tally-bin="${key}"><b>${item.icon} ${item.name}</b><div class="tally-marks">${"丨".repeat(counts[key])||"等待记录"}</div><div class="tally-bar" style="transform:scaleX(${counts[key]/4})"></div></button>`).join("");$('stageLabel').textContent=`已记录 ${placed.size} / 10`;$('totalResult').textContent=done?10:"？";$('catStat').textContent=done?counts.cat:"？";$('dogStat').textContent=done?counts.dog:"？";$('rabbitStat').textContent=done?counts.rabbit:"？";const dropBin=lastDrop?$('tallyBoard').querySelector(`[data-tally-bin="${lastDrop}"]`):null;if(dropBin)dropBin.classList.add("stage-pop");if(done){if(!celebrated){celebrated=true;say("10张卡全部记录完成，现在可以比较各栏数量。","ok",dropBin,{bubble:false,banner:"10 张调查卡全部记录完成！",sound:"win"});}else say("10张卡全部记录完成，现在可以比较各栏数量。","ok",dropBin,{bubble:false});}else{celebrated=false;if(selected!==null){const card=$('dataPool').querySelector(`[data-record="${selected}"]`);say("点击与调查卡相同的动物栏目。","info",card,{bubble:true});}else say("先从上方点选一张调查卡。","info",$('dataPool'),{bubble:false});}lastDrop=null;}
$('dataPool').addEventListener('click',event=>{const button=event.target.closest('[data-record]');if(button&&!placed.has(Number(button.dataset.record))){selected=Number(button.dataset.record);render()}});
$('tallyBoard').addEventListener('click',event=>{const bin=event.target.closest('[data-tally-bin]');if(!bin||selected===null)return;const expected=records[selected];if(bin.dataset.tallyBin===expected){placed.add(selected);counts[expected]++;lastDrop=expected;selected=null;render()}else if(SL&&SL.feedback)SL.feedback('stageMessage',"栏目不匹配，再看清调查卡上的动物。","bad",{anchor:bin,bubble:true,animate:true,force:true,sound:"bad"});else $('stageMessage').textContent="栏目不匹配，再看清调查卡上的动物。"});
$('resetLab').addEventListener('click',()=>{selected=null;placed=new Set();counts={cat:0,dog:0,rabbit:0};lastDrop=null;celebrated=false;render()});
render()})();
window.SujiaoLesson?.sound?.enable();
// <<<PAGE_BEHAVIOR_END>>>
}
