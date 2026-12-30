"use strict";

import fs from "node:fs";
import path from "node:path";
import {LABELS,TIERS,SOLIDS,SOLID_IDS,mulberry32,makeMission,validateMission,validateSelection,revealSelection,relationByLabel} from "../../src/static/site/games/fold-core.js";
import {projectRoot,readPageSource} from "../../scripts/lib/page-source.mjs";

function assert(condition,message){ if(!condition){console.error(`断言失败：${message}`);process.exit(1);} }

function verifyPageModules(){
  const page=readPageSource("games/folding-nets.html");
  const gameDir=path.join(projectRoot,"src/static/site/games");
  const game=fs.readFileSync(path.join(gameDir,"fold-game.js"),"utf8");
  const src=page.scripts.filter(script=>"src" in script).map(script=>script.src);
  assert(src.some(path=>path.startsWith("fold-game.bundle.js")),"页面未加载游戏构建产物");
  assert(src.every(path=>!/^https?:/i.test(path)),"页面不应依赖远程脚本");
  for(const file of ["fold-game.js","fold-game.bundle.js","fold-core.js"]){
    assert(fs.existsSync(path.join(gameDir,file)),`缺少本地模块 ${file}`);
  }
  assert(!page.bodyHtml.includes("<canvas")&&!game.includes("THREE"),"关系推演版不应继续加载3D观察台");
}

function pointKey(point){ return `${point[0]},${point[1]}`; }
function edgeKey(a,b){ return [pointKey(a),pointKey(b)].sort().join("|"); }
function flatSharedEdges(mission){
  const edges=new Map();
  for(const face of mission.faces) for(let i=0;i<face.points.length;i++){
    const key=edgeKey(face.points[i],face.points[(i+1)%face.points.length]);
    edges.set(key,(edges.get(key)||0)+1);
  }
  return [...edges.values()].filter(count=>count===2).length;
}

function expectedCounts(){ return {cube:[8,6],cuboid:[8,6],triPrism:[6,5],squarePyramid:[5,5],tetrahedron:[4,4]}; }

function run(){
  const started=Date.now(),perTier=1500;verifyPageModules();
  console.log("✅ 页面模块：关系推演玩法与几何核心均为本地依赖，未加载3D观察台");
  assert(SOLID_IDS.length===5,`应有5类立体，得到${SOLID_IDS.length}`);
  for(const id of SOLID_IDS){
    const solid=SOLIDS[id],[vertexCount,faceCount]=expectedCounts()[id];
    assert(solid.vertices.length===vertexCount&&solid.faces.length===faceCount,`${solid.name} 顶点/面数量错误`);
    assert(solid.corners.length===vertexCount,`${solid.name} 顶点关联组不完整`);
    for(const [face,neighbors] of Object.entries(solid.adjacency)){
      assert(neighbors.length>=3,`${solid.name} 的 ${face} 共棱面过少`);
      assert(neighbors.every(other=>solid.adjacency[other].includes(face)),`${solid.name} 邻接不对称`);
    }
  }
  console.log("✅ 几何库：正方体、长方体、三棱柱、四棱锥、三棱锥的面/棱/顶点拓扑完整");

  const seenSolids=new Set(),seenMechanics=new Set();
  for(let tier=1;tier<=5;tier++){
    const tierSolids=new Set(),tierMechanics=new Set();
    for(let index=0;index<perTier;index++){
      const mission=makeMission(tier,mulberry32((tier*900001+index*131+47)>>>0));
      assert(validateMission(mission),`T${tier}#${index} 任务结构非法`);
      assert(mission.faces.length<=LABELS.length,`T${tier}#${index} 面标签超量`);
      assert(new Set(mission.faces.map(face=>face.label)).size===mission.faces.length,`T${tier}#${index} 标签不唯一`);
      assert(flatSharedEdges(mission)===mission.faces.length-1,`T${tier}#${index} 展开图平面连接不是树结构`);
      const answer=revealSelection(mission);assert(validateSelection(mission,answer),`T${tier}#${index} 揭示答案不可提交`);
      if(mission.mechanic==="neighbors") assert(answer.every(label=>relationByLabel(mission,mission.target,label)==="adjacent"),`T${tier}#${index} 共棱答案错误`);
      if(mission.mechanic==="opposite") assert(relationByLabel(mission,mission.target,answer[0])==="opposite",`T${tier}#${index} 对面答案错误`);
      if(mission.mechanic==="neighbors"||mission.mechanic==="opposite"){
        const target=mission.faces.find(face=>face.label===mission.target),flatNeighbors=[];
        for(const other of mission.faces){
          if(other===target) continue;
          const targetEdges=target.points.map((point,i)=>edgeKey(point,target.points[(i+1)%target.points.length]));
          const otherEdges=other.points.map((point,i)=>edgeKey(point,other.points[(i+1)%other.points.length]));
          if(targetEdges.some(edge=>otherEdges.includes(edge))) flatNeighbors.push(other.id);
        }
        assert(mission.solid.adjacency[target.id].some(id=>!flatNeighbors.includes(id)),`T${tier}#${index} 缺少折起后补边关系`);
      }
      tierSolids.add(mission.solidId);tierMechanics.add(mission.mechanic);seenSolids.add(mission.solidId);seenMechanics.add(mission.mechanic);
    }
    console.log(`✅ T${tier} [${TIERS[tier].name}] ${perTier}题 | 立体 ${[...tierSolids].join("/")} | 玩法 ${[...tierMechanics].join("/")}`);
  }
  assert(seenSolids.size===5,"题库未覆盖全部五类立体");assert(seenMechanics.size===4,"题库未覆盖四类玩法");
  console.log(`\n🎉 展开图推演核心通过：5档 × ${perTier} = ${perTier*5} 题；五类立体、四类关系任务全部有效。用时 ${((Date.now()-started)/1000).toFixed(2)}s`);
}

run();
