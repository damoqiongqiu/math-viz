export function mulberry32(seed){
  let a=seed>>>0;
  return function(){
    a|=0;a=(a+0x6D2B79F5)|0;
    let t=Math.imul(a^(a>>>15),1|a);
    t=(t+Math.imul(t^(t>>>7),61|t))^t;
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}

export function pick(rnd,arr){ return arr[Math.floor(rnd()*arr.length)]; }
export function shuffle(arr,rnd){
  for(let i=arr.length-1;i>0;i--){
    const j=Math.floor(rnd()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}

export const LABELS=["甲","乙","丙","丁","戊","己"];
export const MECHANIC_NAMES={opposite:"找对面",neighbors:"查共棱",bases:"辨底面",corner:"围顶点"};
export const TIERS=[
  null,
  {name:"正方体",mark:"01",solids:["cube"],mechanics:["opposite","neighbors"],label:"从熟悉的六个正方形建立空间关系"},
  {name:"长方体",mark:"02",solids:["cuboid"],mechanics:["opposite","neighbors","corner"],label:"区分三组不同大小的相对面"},
  {name:"三棱柱",mark:"03",solids:["triPrism"],mechanics:["bases","neighbors","corner"],label:"观察三块侧面与两块三角形底面"},
  {name:"棱锥",mark:"04",solids:["squarePyramid","tetrahedron"],mechanics:["neighbors","corner"],label:"比较四棱锥和三棱锥的顶点结构"},
  {name:"混合侦察",mark:"05",solids:["cube","cuboid","triPrism","squarePyramid","tetrahedron"],mechanics:["opposite","neighbors","bases","corner"],label:"五类立体随机出现，先辨形再判断"},
];

const boxVertices=(x,y,z)=>[
  [-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],
  [-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],
];
const BOX_FACES=[
  {id:"front",vertices:[0,1,2,3]},{id:"right",vertices:[1,5,6,2]},
  {id:"back",vertices:[5,4,7,6]},{id:"left",vertices:[4,0,3,7]},
  {id:"top",vertices:[3,2,6,7]},{id:"bottom",vertices:[4,5,1,0]},
];
const boxNet=(w,d,h)=>({
  left:[[20+w,100],[20+w+d,100],[20+w+d,100+h],[20+w,100+h]],
  front:[[20+w+d,100],[20+2*w+d,100],[20+2*w+d,100+h],[20+w+d,100+h]],
  right:[[20+2*w+d,100],[20+2*w+2*d,100],[20+2*w+2*d,100+h],[20+2*w+d,100+h]],
  back:[[20+2*w+2*d,100],[20+3*w+2*d,100],[20+3*w+2*d,100+h],[20+2*w+2*d,100+h]],
  top:[[20+w+d,100-d],[20+2*w+d,100-d],[20+2*w+d,100],[20+w+d,100]],
  bottom:[[20+w+d,100+h],[20+2*w+d,100+h],[20+2*w+d,100+h+d],[20+w+d,100+h+d]],
});

const SOLID_DEFS={
  cube:{
    name:"正方体",short:"6个正方形面",vertices:boxVertices(.72,.72,.72),faces:BOX_FACES,
    oppositePairs:[["front","back"],["left","right"],["top","bottom"]],basePairs:[],
    nets:[boxNet(76,76,76)],defaultRotation:[-.48,.62,0],cameraDistance:6.3,
  },
  cuboid:{
    name:"长方体",short:"3组不同方向的矩形面",vertices:boxVertices(.92,.61,.48),faces:BOX_FACES,
    oppositePairs:[["front","back"],["left","right"],["top","bottom"]],basePairs:[],
    nets:[boxNet(105,62,72)],defaultRotation:[-.42,.66,0],cameraDistance:6.3,
  },
  triPrism:{
    name:"三棱柱",short:"2个三角形底面 + 3个矩形侧面",
    vertices:[[-.82,-.55,.66],[.82,-.55,.66],[0,.76,.66],[-.82,-.55,-.66],[.82,-.55,-.66],[0,.76,-.66]],
    faces:[
      {id:"frontBase",vertices:[0,1,2]},{id:"backBase",vertices:[4,3,5]},
      {id:"lowerSide",vertices:[3,4,1,0]},{id:"rightSide",vertices:[4,5,2,1]},
      {id:"leftSide",vertices:[5,3,0,2]},
    ],
    oppositePairs:[["frontBase","backBase"]],basePairs:[["frontBase","backBase"]],
    nets:[{
      frontBase:[[38,104],[128,104],[83,32]],backBase:[[218,214],[308,214],[263,286]],
      lowerSide:[[38,104],[128,104],[128,214],[38,214]],rightSide:[[128,104],[218,104],[218,214],[128,214]],
      leftSide:[[218,104],[308,104],[308,214],[218,214]],
    }],defaultRotation:[-.34,.68,-.08],cameraDistance:6.5,
  },
  squarePyramid:{
    name:"四棱锥",short:"1个正方形底面 + 4个三角形侧面",
    vertices:[[-.78,-.58,.78],[.78,-.58,.78],[.78,-.58,-.78],[-.78,-.58,-.78],[0,.9,0]],
    faces:[
      {id:"base",vertices:[3,2,1,0]},{id:"front",vertices:[0,1,4]},
      {id:"right",vertices:[1,2,4]},{id:"back",vertices:[2,3,4]},{id:"left",vertices:[3,0,4]},
    ],oppositePairs:[],basePairs:[],nets:[{
      base:[[110,105],[210,105],[210,205],[110,205]],front:[[110,105],[210,105],[160,25]],
      right:[[210,105],[290,155],[210,205]],back:[[110,205],[210,205],[160,285]],left:[[30,155],[110,105],[110,205]],
    }],defaultRotation:[-.3,.72,0],cameraDistance:6.5,
  },
  tetrahedron:{
    name:"三棱锥",short:"4个三角形面，每两个面都共棱",
    vertices:[[0,.92,0],[-.86,-.56,.58],[.86,-.56,.58],[0,-.56,-.92]],
    faces:[
      {id:"front",vertices:[1,2,0]},{id:"right",vertices:[2,3,0]},
      {id:"back",vertices:[3,1,0]},{id:"base",vertices:[3,2,1]},
    ],oppositePairs:[],basePairs:[],nets:[{
      front:[[105,105],[215,105],[160,18]],right:[[215,105],[270,192],[160,192]],
      back:[[160,192],[50,192],[105,105]],base:[[105,105],[160,192],[215,105]],
    }],defaultRotation:[-.28,.76,0],cameraDistance:6.3,
  },
};

const edgeKey=(a,b)=>a<b?`${a}:${b}`:`${b}:${a}`;
function enrichSolid(def,id){
  const adjacency=Object.fromEntries(def.faces.map(face=>[face.id,[]]));
  const edgesByFace=new Map();
  for(const face of def.faces){
    const edges=[];
    for(let i=0;i<face.vertices.length;i++) edges.push(edgeKey(face.vertices[i],face.vertices[(i+1)%face.vertices.length]));
    edgesByFace.set(face.id,new Set(edges));
  }
  for(let i=0;i<def.faces.length;i++) for(let j=i+1;j<def.faces.length;j++){
    const a=def.faces[i],b=def.faces[j];
    if([...edgesByFace.get(a.id)].some(edge=>edgesByFace.get(b.id).has(edge))){ adjacency[a.id].push(b.id);adjacency[b.id].push(a.id); }
  }
  const corners=def.vertices.map((_,index)=>def.faces.filter(face=>face.vertices.includes(index)).map(face=>face.id)).filter(group=>group.length>=3);
  return {...def,id,adjacency,corners};
}

export const SOLIDS=Object.fromEntries(Object.entries(SOLID_DEFS).map(([id,def])=>[id,enrichSolid(def,id)]));
export const SOLID_IDS=Object.keys(SOLIDS);
export const faceByLabel=(faces,label)=>faces.find(face=>face.label===label);
export const faceById=(faces,id)=>faces.find(face=>face.id===id);
export const pairKey=(a,b)=>[a,b].sort().join("|");

function compatibleMechanics(solid,mechanics){
  return mechanics.filter(mechanic=>{
    if(mechanic==="opposite") return solid.oppositePairs.length>0;
    if(mechanic==="bases") return solid.basePairs.length>0;
    return true;
  });
}

function labelsForIds(ids,faces){ return ids.map(id=>faceById(faces,id).label); }
function idForLabel(label,faces){ return faceByLabel(faces,label)?.id; }
function pointKey2(point){ return `${point[0]},${point[1]}`; }
function netEdgeKey(a,b){ return [pointKey2(a),pointKey2(b)].sort().join("|"); }
function netAdjacency(faces){
  const edges=new Map(),adjacency=Object.fromEntries(faces.map(face=>[face.id,[]]));
  for(const face of faces) for(let i=0;i<face.points.length;i++){
    const key=netEdgeKey(face.points[i],face.points[(i+1)%face.points.length]);
    if(!edges.has(key)) edges.set(key,[]);edges.get(key).push(face.id);
  }
  for(const ids of edges.values()) if(ids.length===2){adjacency[ids[0]].push(ids[1]);adjacency[ids[1]].push(ids[0]);}
  return adjacency;
}

export function makeMission(tier,rnd){
  const config=TIERS[tier];
  if(!config) throw new Error(`未知档位 ${tier}`);
  let solid=SOLIDS[pick(rnd,config.solids)];
  let mechanics=compatibleMechanics(solid,config.mechanics);
  if(!mechanics.length){ solid=SOLIDS.cube;mechanics=["neighbors"]; }
  const mechanic=pick(rnd,mechanics),labels=shuffle(LABELS.slice(0,solid.faces.length),rnd);
  const faces=solid.faces.map((face,index)=>({...face,label:labels[index]}));
  const net=pick(rnd,solid.nets),netFaces=faces.map(face=>({...face,points:net[face.id].map(point=>point.slice())}));
  const flat=netAdjacency(netFaces);
  let target=null,required=0,answers=[],question="";
  if(mechanic==="opposite"){
    const usefulTargets=solid.oppositePairs.flat().filter(id=>solid.adjacency[id].some(neighbor=>!flat[id].includes(neighbor)));
    const targetId=pick(rnd,usefulTargets.length?usefulTargets:solid.oppositePairs.flat()),pair=solid.oppositePairs.find(item=>item.includes(targetId)),answerId=pair.find(id=>id!==targetId);
    target=faceById(faces,targetId).label;required=1;answers=[[faceById(faces,answerId).label]];
    question=`点出与 <b>${target}</b> 位于立体另一侧、且不共棱的面`;
  }else if(mechanic==="neighbors"){
    const usefulFaces=faces.filter(face=>solid.adjacency[face.id].some(neighbor=>!flat[face.id].includes(neighbor)));
    const targetFace=pick(rnd,usefulFaces.length?usefulFaces:faces);target=targetFace.label;
    const answer=labelsForIds(solid.adjacency[targetFace.id],faces);required=answer.length;answers=[answer];
    question=`圈出与 <b>${target}</b> 共用一条棱的全部 ${required} 个面`;
  }else if(mechanic==="bases"){
    const pair=pick(rnd,solid.basePairs);required=2;answers=[labelsForIds(pair,faces)];
    question=`找出${solid.name}中互相平行、形状相同的两个底面`;
  }else{
    const corner=pick(rnd,solid.corners),targetId=pick(rnd,corner);
    target=faceById(faces,targetId).label;required=corner.length;
    answers=solid.corners.filter(group=>group.includes(targetId)&&group.length===required).map(group=>labelsForIds(group,faces));
    question=`保留 <b>${target}</b>，再选 ${required-1} 个面，让这 ${required} 个面共同经过一个顶点`;
  }
  return {tier,mechanic,solidId:solid.id,solidName:solid.name,solidShort:solid.short,solid,faces:netFaces,target,question,required,answers,netName:`${solid.name}展开图`};
}

export function validateSelection(mission,labels){
  const selected=[...new Set(labels)];
  return mission.answers.some(answer=>selected.length===answer.length&&selected.every(label=>answer.includes(label)));
}

export function revealSelection(mission){ return mission.answers[0].slice(); }

export function validateSolid(solid){
  if(!solid||solid.faces.length<4||solid.vertices.length<4) return false;
  const ids=solid.faces.map(face=>face.id);
  if(new Set(ids).size!==ids.length) return false;
  if(solid.faces.some(face=>face.vertices.length<3||face.vertices.some(index=>!solid.vertices[index]))) return false;
  for(const id of ids){
    if(!solid.adjacency[id]?.every(other=>solid.adjacency[other]?.includes(id))) return false;
  }
  return solid.corners.every(group=>group.length>=3&&group.every(id=>ids.includes(id)));
}

export function validateMission(mission){
  if(!mission||!validateSolid(mission.solid)||mission.faces.length!==mission.solid.faces.length) return false;
  if(new Set(mission.faces.map(face=>face.label)).size!==mission.faces.length) return false;
  if(mission.faces.some(face=>!Array.isArray(face.points)||face.points.length<3)) return false;
  if(!mission.answers.length||mission.answers.some(answer=>answer.length!==mission.required)) return false;
  return mission.answers.every(answer=>validateSelection(mission,answer));
}

export function relationByLabel(mission,a,b){
  const aId=idForLabel(a,mission.faces),bId=idForLabel(b,mission.faces);
  if(aId===bId) return "same";
  if(mission.solid.adjacency[aId]?.includes(bId)) return "adjacent";
  if(mission.solid.oppositePairs.some(pair=>pair.includes(aId)&&pair.includes(bId))) return "opposite";
  return "separate";
}
