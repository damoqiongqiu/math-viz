"use strict";

const LEVELS=[null,
  {name:"入门",stars:1,label:"一个箱子也要先绕到正确方向",map:["########","#   .  #","#  $   #","#      #","#   @  #","########"]},
  {name:"上手",stars:2,label:"两个箱子，先后顺序会影响通路",map:["#########","#   .   #","#   $   #","# # # # #","#   $   #","#   . @ #","#########"]},
  {name:"进阶",stars:3,label:"绕到箱子背后，避免把路堵死",map:["##########","#   .    #","# # $ #  #","#   $    #","# # . #@ #","#        #","##########"]},
  {name:"烧脑",stars:4,label:"三个箱子，停靠点要提前安排",map:["###########","#   .     #","# # $ # # #","#   $     #","# # . # # #","#   $  @  #","#   .     #","###########"]},
  {name:"挑战",stars:5,label:"四个箱子，错误推法会制造死角",map:["############","#     #    #","# .$. # .  #","#  $  # $  #","#     #    #","# .   $ @  #","############"]},
  {name:"专家",stars:6,label:"四箱双区，先处理哪一侧很关键",map:["############","#   .      #","# # $ # #  #","#   $   .  #","# # . # $  #","#     $ @  #","#   .      #","############"]},
  {name:"大师",stars:7,label:"四箱对称盘，容易把箱子堵在中线",map:["#############","#   .   .   #","# # $ # $ # #","#     #     #","# # . # . # #","#   $   $ @ #","#           #","#############"]},
  {name:"终极",stars:8,label:"四箱长走廊，必须连续规划多次绕位",map:["##############","#   .   .    #","# # $ #   #  #","#   $   $    #","# # . # $ #  #","#   .    @   #","##############"]},
  {name:"复古I",stars:9,label:"老手机味道：三箱入库，路线很长",map:["############","#     #    #","# $$  # .. #","#  $      .#","# ## # ##  #","#    @     #","############"]},
  {name:"复古II",stars:10,label:"三箱长线调度，走错顺序会反复返工",map:["#############","#     #     #","# $$  # ..  #","#  $      . #","# ## # ## # #","#    @      #","#############"]},
  {name:"复古III",stars:11,label:"同样三箱，多一道墙就多一层绕位",map:["#############","#     #     #","# $$  # ..  #","#  $      . #","# ## ### #  #","#    @      #","#############"]},
  {name:"复古IV",stars:12,label:"四箱复古大关，先处理错会一路卡死",map:["#############","#     #     #","# $$  # ..  #","#  $      . #","# ## # ##   #","#    @  $ . #","#############"]},
];
const DIRS={U:[-1,0],D:[1,0],L:[0,-1],R:[0,1]};
function key(r,c){ return r+","+c; }
function parse(map){
  const w=Math.max(...map.map(s=>s.length)), grid=[], targets=new Set(), boxes=[];
  let player=null;
  for(let r=0;r<map.length;r++){
    const row=map[r].padEnd(w," ").split("");
    for(let c=0;c<w;c++){
      const ch=row[c];
      if(ch==="."){ targets.add(key(r,c)); row[c]=" "; }
      if(ch==="$"){ boxes.push(key(r,c)); row[c]=" "; }
      if(ch==="@"){ player=key(r,c); row[c]=" "; }
      if(ch==="*"){ targets.add(key(r,c)); boxes.push(key(r,c)); row[c]=" "; }
      if(ch==="+"){ targets.add(key(r,c)); player=key(r,c); row[c]=" "; }
    }
    grid.push(row);
  }
  return {grid,targets,boxes:boxes.sort(),player};
}
function rc(k){ const [r,c]=k.split(",").map(Number); return [r,c]; }
function isWall(grid,r,c){ return r<0||c<0||r>=grid.length||c>=grid[0].length||grid[r][c]==="#"; }
function stateKey(player,boxes){ return player+"|"+boxes.join(";"); }
function won(targets,boxes){ return boxes.every(b=>targets.has(b)); }
function solve(level,max=6000000){
  const p=parse(level.map), start=stateKey(p.player,p.boxes), q=[{player:p.player,boxes:p.boxes,path:""}], seen=new Set([start]);
  for(let head=0;head<q.length&&head<max;head++){
    const cur=q[head], boxSet=new Set(cur.boxes);
    if(won(p.targets,cur.boxes)) return cur.path;
    const [pr,pc]=rc(cur.player);
    for(const [d,[dr,dc]] of Object.entries(DIRS)){
      const nr=pr+dr,nc=pc+dc,nk=key(nr,nc);
      if(isWall(p.grid,nr,nc)) continue;
      let boxes=cur.boxes.slice();
      if(boxSet.has(nk)){
        const br=nr+dr,bc=nc+dc,bk=key(br,bc);
        if(isWall(p.grid,br,bc)||boxSet.has(bk)) continue;
        boxes=boxes.map(b=>b===nk?bk:b).sort();
      }
      const sk=stateKey(nk,boxes);
      if(seen.has(sk)) continue;
      seen.add(sk); q.push({player:nk,boxes,path:cur.path+d});
    }
  }
  return null;
}
function assert(c,m){ if(!c){ console.error("断言失败："+m); process.exit(1); } }
console.log("推箱子关卡可解性验证：");
for(let i=1;i<LEVELS.length;i++){
  const level=LEVELS[i], parsed=parse(level.map);
  assert(parsed.targets.size===parsed.boxes.length, `T${i} 目标点和箱子数量不一致`);
  assert(parsed.player, `T${i} 没有玩家`);
  const path=solve(level);
  assert(path, `T${i} 无解`);
  console.log(`T${i} ${level.name}: ${parsed.grid.length}×${parsed.grid[0].length}, 箱子 ${parsed.boxes.length}, 自动解 ${path.length} 步`);
}
console.log("verify_sokoban passed");

export { LEVELS, solve };
