// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-date-calendar-2.html 的原始内联脚本 #1 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";
const $=id=>document.getElementById(id),SL=window.SujiaoLesson;
const months=Array.from({length:12},(_,i)=>i+1),big=new Set([1,3,5,7,8,10,12]);
let selected=null,placed=new Map(),lastDrop=null,celebrated=false,booted=false;
const group=m=>m===2?'feb':big.has(m)?'big':'small';
const meta={big:'31天 · 大月',small:'30天 · 小月',feb:'二月 · 28或29天'};
function values(key){return months.filter(m=>placed.get(m)===key)}
function say(text,kind,anchor,extra){const el=$('stageMessage');if(!el)return;const opts=extra||{};if(SL&&SL.feedback){SL.feedback(el,text,kind,{anchor:anchor||null,animate:booted,bubble:booted&&opts.bubble!==false,force:booted,banner:opts.banner,sound:booted?opts.sound:null});}else{el.className=`stage-message ${kind==='ok'?'success':kind==='bad'?'is-bad':'is-info'}`;el.textContent=text;}booted=true;}
function render(){const finished=placed.size===12,pool=$('monthPool'),bins=$('monthBins');pool.innerHTML=months.map(m=>`<button type="button" class="month-card ${selected===m?"selected":""} ${placed.has(m)?"placed":""}" data-month="${m}">${m}月</button>`).join("");bins.innerHTML=Object.entries(meta).map(([key,label])=>`<button type="button" class="month-bin" data-month-bin="${key}">${label}<div class="month-values">${values(key).map(m=>`${m}月`).join('、')}</div></button>`).join("");$('stageLabel').textContent=`已整理 ${placed.size} / 12`;$('monthResult').textContent=finished?12:"？";$('bigStat').textContent=finished?values('big').length:"？";$('smallStat').textContent=finished?values('small').length:"？";$('febStat').textContent=finished?"1个月":"？";const dropBin=lastDrop?bins.querySelector(`[data-month-bin="${lastDrop.key}"]`):null;if(dropBin)dropBin.classList.add("stage-pop");if(finished){if(!celebrated){celebrated=true;say("12个月全部归位：7个大月、4个小月和二月。","ok",dropBin,{bubble:false,banner:"全部归位！7 个大月 · 4 个小月 · 二月",sound:"win"});}else say("12个月全部归位：7个大月、4个小月和二月。","ok",dropBin,{bubble:false});}else{celebrated=false;if(selected){const card=pool.querySelector(`[data-month="${selected}"]`);say(`请选择${selected}月对应的天数盒。`,"info",card,{bubble:true});}else say("先从上方选择一张月份卡。","info",pool,{bubble:false,sound:lastDrop?"ok":null});}lastDrop=null;}
$('monthPool').addEventListener('click',event=>{const button=event.target.closest('[data-month]');if(button&&!placed.has(Number(button.dataset.month))){selected=Number(button.dataset.month);render()}});
$('monthBins').addEventListener('click',event=>{const bin=event.target.closest('[data-month-bin]');if(!bin||selected===null)return;if(group(selected)===bin.dataset.monthBin){placed.set(selected,bin.dataset.monthBin);lastDrop={key:bin.dataset.monthBin,month:selected};selected=null;render()}else{bin.classList.remove("stage-shake");void bin.offsetWidth;bin.classList.add("stage-shake");window.setTimeout(()=>bin.classList.remove("stage-shake"),480);if(SL&&SL.feedback)SL.feedback('stageMessage',"这个月不属于该天数盒，再想一想月份天数。",'bad',{anchor:bin,bubble:true,animate:true,force:true,sound:"bad"});else $('stageMessage').textContent="这个月不属于该天数盒，再想一想月份天数。"}});
$('resetLab').addEventListener('click',()=>{selected=null;placed=new Map();lastDrop=null;celebrated=false;render()});
render()})();
window.SujiaoLesson?.enableDragPlace?.({ source: "#monthPool", itemSelector: "[data-month]", dropRoot: "#monthBins", dropSelector: "[data-month-bin]" });
window.SujiaoLesson?.sound?.enable();
// <<<PAGE_BEHAVIOR_END>>>
}
