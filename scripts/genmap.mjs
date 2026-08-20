// 巴郡东郊的**布局生成器**。shared/map.ts 里那份 obstacles 字面量与
// shared/mobs.ts 里的 MOB_SPAWNS 都是这个脚本跑出来的。
//
// 为什么要有它：地带边界改成不规则之后，「某个坐标属于哪一带」已经不能靠肉眼
// 估——手摆的地标十有八九落错带，摆完还得逐个验刷怪点净空与泛洪连通性。
// 这个脚本负责按地带定位、按刷怪点净空推挤、按泛洪填平孤岛，全部通过才输出。
//
// 用法（注意 nvm 的 shell 包装函数会让 node 直接报错）：
//   unset -f node npm npx nvm; export PATH="/opt/homebrew/bin:$PATH"
//   npx tsx scripts/genmap.mjs            # 打印字面量
//   WHY=1 npx tsx scripts/genmap.mjs      # 连带打印每个被丢掉的障碍与原因
//
// 输出是**静态字面量**而不是运行时生成：可 review、可 diff、启动零开销，
// 而且 tests/map.test.ts 校验的就是那份字面量本身。
//
// 改完记得跑 npm test —— 三条硬约束在 tests/map.test.ts 里。
import {
  CELL, CENTER_X as CX, CENTER_Y as CY, MAP_W as MAP,
  MOB_R, PLAYER_R, RING_INNER, RING_MID,
} from '../shared/constants.ts'
import { ringAt, ringRadiusAt } from '../shared/map.ts'

const GRID = MAP / CELL
const PATROL = 120
/** 障碍表面到刷怪点的最小距离。为什么是 190 见 shared/map.ts 的注释 */
const CLEAR = 190

const ringR = ringRadiusAt

const D=Math.PI/180
// ── 刷怪点：角度手挑（不均匀），距离按各自角度的地带宽度取比例 ──
const SPEC=[
  ['m1','zhuyeqing',168,0.80],['m2','zhuyeqing',-34,0.86],['m3','zhuyeqing',77,0.72],
  ['m4','xiaomihou',-126,0.34],['m5','xiaomihou',19,0.58],['m6','xiaomihou',104,0.80],
  ['m7','hongdiao',214,0.30],['m8','hongdiao',-48,0.55],
]
const spawns=SPEC.map(([id,type,deg,f])=>{const a=deg*D
  const ri=ringR(RING_INNER,a),rm=ringR(RING_MID,a)
  let d
  if(type==='zhuyeqing')d=ri*f
  else if(type==='xiaomihou')d=ri+(rm-ri)*f
  else {
    // 外环：标称在中环外侧一点，但要保证半径 120 的巡逻圆离图边还有余量
    const MARGIN=210
    const cap=Math.min(
      Math.abs(Math.cos(a))<1e-6?Infinity:(Math.cos(a)>0?MAP-MARGIN-CX:MARGIN-CX)/Math.cos(a),
      Math.abs(Math.sin(a))<1e-6?Infinity:(Math.sin(a)>0?MAP-MARGIN-CY:MARGIN-CY)/Math.sin(a))
    d=Math.min(rm*(1.05+f*0.14),cap)
    if(d<rm*1.03)throw new Error(`${id} 这个方位塞不进外环：cap=${Math.round(cap)} < 中环 ${Math.round(rm)}，把角度挪向对角线`)
  }
  return {id,type,x:Math.round(CX+Math.cos(a)*d),y:Math.round(CY+Math.sin(a)*d)}})

// ── LCG，确定式 ──
let s=0x2f6e2b1
const rnd=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}
const rr=(lo,hi)=>lo+rnd()*(hi-lo)

const O=[]
const push=(o,want,tag)=>{O.push({...o,want,tag})}
const surfDist=(o,x,y)=>o.shape==='circle'
  ? Math.hypot(x-o.x,y-o.y)-o.r
  : Math.hypot(Math.max(o.x-x,0,x-(o.x+o.w)),Math.max(o.y-y,0,y-(o.y+o.h)))
const ctr=o=>o.shape==='circle'?{x:o.x,y:o.y}:{x:o.x+o.w/2,y:o.y+o.h/2}
const inMap=o=>o.shape==='circle'
  ? o.x-o.r>150&&o.y-o.r>150&&o.x+o.r<MAP-150&&o.y+o.r<MAP-150
  : o.x>150&&o.y>150&&o.x+o.w<MAP-150&&o.y+o.h<MAP-150
const move=(o,dx,dy)=>({...o,x:Math.round(o.x+dx),y:Math.round(o.y+dy)})

/**
 * 摆一个障碍：撞到刷怪点的 190 净空就沿「远离该点」的方向推，推不开才丢。
 * 直接丢会把手摆的地标（城角、竹丛）一起丢掉，上一版就是这么变稀的。
 */
function place(o,want,tag){
  let cur=o
  for(let t=0;t<24;t++){
    const c=ctr(cur)
    let worst=null,worstGap=0
    for(const sp of spawns){
      const gap=CLEAR-surfDist(cur,sp.x,sp.y)
      if(gap>worstGap){worstGap=gap;worst=sp}
    }
    if(!worst){
      const why=r=>{if(process.env.WHY)console.log(`  ✗ ${tag} (${cur.x},${cur.y}) ${r}`);return false}
      if(!inMap(cur))return why('出图边距')
      if(ringAt(c.x,c.y)!==want)return why(`落在 ${ringAt(c.x,c.y)} 应 ${want}，距中心 ${Math.round(Math.hypot(c.x-CX,c.y-CY))} 该角度中环 ${Math.round(ringR(RING_MID,Math.atan2(c.y-CY,c.x-CX)))} 内环 ${Math.round(ringR(RING_INNER,Math.atan2(c.y-CY,c.x-CX)))}`)
      if(surfDist(cur,CX,CY)<60)return why('压到中心村')
      push(cur,want,tag);return true
    }
    const dx=c.x-worst.x,dy=c.y-worst.y,d=Math.hypot(dx,dy)||1
    cur=move(cur,(dx/d)*(worstGap+12),(dy/d)*(worstGap+12))
  }
  if(process.env.WHY)console.log(`  ✗ ${tag} 推 24 次仍撞刷怪点净空`)
  return false
}

// ═══ 1. 中心村：不规则院落，缺口开在不整齐的方位 ═══
for(const o of [
  {shape:'rect',x:1024,y:1030,w:120,h:74},   // 西北 屋舍
  {shape:'rect',x:1024,y:1240,w:64,h:130},   // 西 夯土墙（偏长）
  {shape:'rect',x:1262,y:1016,w:78,h:96},    // 东北 谷仓
  {shape:'rect',x:1300,y:1240,w:56,h:76},    // 东 短墙
  {shape:'rect',x:1240,y:1290,w:140,h:58},   // 东南 长屋
  {shape:'rect',x:1090,y:1300,w:74,h:70},    // 南 灶房
]) push(o,'bamboo','village')

// ═══ 2. 竹林：西南连成一片，其余零散单株 ═══
// 丛心手挑，不成规律；每个丛心带的株数也不同
for(const [bx,by,n,sp] of [
  [830,1440,4,80],[960,1520,3,75],[720,1180,3,85],  // 西南 一大片
  [1560,1120,2,70],[1470,860,2,65],                  // 东北 两小簇
  [1180,760,1,0],[1690,1320,1,0],[900,880,1,0],      // 零散单株
  [1350,1560,2,60],[1620,1480,1,0],
]){
  for(let k=0;k<n;k++){
    const o={shape:'circle',
      x:Math.round(bx+(k?rr(-sp,sp):0)),y:Math.round(by+(k?rr(-sp,sp):0)),
      r:Math.round(rr(28,58))}
    // 推挤之后容易叠成重影，同类之间留一点间距
    const dup=O.some(q=>q.tag==='bamboo'&&Math.hypot(q.x-o.x,q.y-o.y)<(q.r+o.r)*0.65)
    if(!dup)place(o,'bamboo','bamboo')
  }
}

// ═══ 3. 主溪：一段弧形水道，中间留浅滩；不成环所以切不断地图 ═══
for(let i=0;i<13;i++){
  const t=i/12
  const a=(-158+t*128)*D
  const ri=ringR(RING_INNER,a),rm=ringR(RING_MID,a)
  const rad=ri+(rm-ri)*(0.40+0.16*Math.sin(t*7.5+1.1))
  const x=CX+Math.cos(a)*rad,y=CY+Math.sin(a)*rad
  if(i===5||i===6)continue // 浅滩：过得去的口子
  const horiz=Math.abs(Math.cos(a))>Math.abs(Math.sin(a))
  const w=horiz?Math.round(rr(160,250)):Math.round(rr(34,48))
  const h=horiz?Math.round(rr(34,48)):Math.round(rr(160,250))
  place({shape:'rect',x:Math.round(x-w/2),y:Math.round(y-h/2),w,h},'creek','creek')
}
// 支流一小段，方位与主溪无关
for(const [deg,len] of [[62,190],[96,160],[140,210]]){
  const a=deg*D,ri=ringR(RING_INNER,a),rm=ringR(RING_MID,a)
  const rad=ri+(rm-ri)*0.55
  const horiz=Math.abs(Math.cos(a))>Math.abs(Math.sin(a))
  const w=horiz?len:42,h=horiz?42:len
  place({shape:'rect',x:Math.round(CX+Math.cos(a)*rad-w/2),y:Math.round(CY+Math.sin(a)*rad-h/2),w,h},'creek','creek')
}
// 溪边卵石
for(let i=0;i<10;i++){
  const a=rr(-Math.PI,Math.PI),ri=ringR(RING_INNER,a),rm=ringR(RING_MID,a)
  const rad=ri+(rm-ri)*rr(0.15,0.85)
  place({shape:'circle',x:Math.round(CX+Math.cos(a)*rad),y:Math.round(CY+Math.sin(a)*rad),r:Math.round(rr(24,42))},'creek','rock')
}

// ═══ 4. 古迹：残垣集中在西南一隅（L 形城角），其余零散 ═══
// ═══ 地标：一段沿古迹带切向铺开的城墙残段（只在一个方位有，故意不对称）═══
// 不用 L 形城角：古迹带在正东正西这种轴向上被图边挤得只剩百来 px，
// 300 px 深的 L 塞不进去。沿**切向**铺开的墙段对径向宽度几乎无要求。
{
  const extent=a=>Math.min(
    Math.abs(Math.cos(a))<1e-6?Infinity:(Math.cos(a)>0?MAP-CX:CX)/Math.abs(Math.cos(a)),
    Math.abs(Math.sin(a))<1e-6?Infinity:(Math.sin(a)>0?MAP-CY:CY)/Math.abs(Math.sin(a)))
  // 选址的优先级：**先看古迹带在这个方位塞不塞得下，再看离刷怪点远不远**。
  // 反过来（先挑刷怪点空档）会挑到正上方那种轴向方位——那里古迹带被图边
  // 挤到只剩几十 px，整段墙一个都摆不下。
  const SPAN=18*D
  const samples=[]
  for(let k=-SPAN;k<=SPAN+1e-9;k+=SPAN/6)samples.push(k)
  const bearings=spawns.map(sp=>Math.atan2(sp.y-CY,sp.x-CX))
  const angGap=a=>Math.min(...bearings.map(b=>
    Math.abs(((a-b+Math.PI*3)%(Math.PI*2))-Math.PI)))
  const floorAt=a0=>Math.min(...samples.map(k=>extent(a0+k)-130))
  const ceilAt =a0=>Math.max(...samples.map(k=>ringR(RING_MID,a0+k)*1.04))
  let best=null,bestGap=-1
  for(let deg=0;deg<360;deg+=2){
    const a=deg*D
    if(floorAt(a)-ceilAt(a)<70)continue          // 径向塞不下，直接淘汰
    const g=Math.min(...samples.map(k=>angGap(a+k)))
    if(g>bestGap){bestGap=g;best=a}
  }
  if(best===null)throw new Error('没有方位能塞下城墙残段：把 RING_MID 调小')
  console.log(`  城墙残段选在 ${Math.round(best/D)}°（径向可用 ${Math.round(floorAt(best)-ceilAt(best))} px，离最近刷怪点方位 ${Math.round(bestGap/D)}°）`)
  const R=ceilAt(best)+Math.min((floorAt(best)-ceilAt(best))*0.45,90)
  // 沿切向走七段，第 3 段留空当城门
  for(let i=0;i<7;i++){
    const a=best+(i-3)*(SPAN/3)
    const rad=R*(1+0.012*Math.sin(i*2.1))       // 半径微抖，不是一条死直线
    if(i===3)continue                            // 城门豁口
    const radial=Math.abs(Math.cos(a))>Math.abs(Math.sin(a))
    const w=radial?42:Math.round(rr(150,210))
    const h=radial?Math.round(rr(150,210)):42
    place({shape:'rect',x:Math.round(CX+Math.cos(a)*rad-w/2),y:Math.round(CY+Math.sin(a)*rad-h/2),w,h},'ruins','wall')
  }
  // 城门两侧的墩台
  for(const side of [-1,1]){
    const a=best+side*(SPAN*0.42)
    place({shape:'circle',x:Math.round(CX+Math.cos(a)*R),y:Math.round(CY+Math.sin(a)*R),r:38},'ruins','wall')
  }
}
// 零散残墙：角度不均，半径夹进图内而不是直接丢
for(const deg of [10,54,128,161,238,266,301,338,190,80]){
  const a=deg*D,rm=ringR(RING_MID,a)
  const cap=Math.min(
    Math.abs(Math.cos(a))<1e-6?Infinity:(Math.cos(a)>0?MAP-260-CX:260-CX)/Math.cos(a),
    Math.abs(Math.sin(a))<1e-6?Infinity:(Math.sin(a)>0?MAP-260-CY:260-CY)/Math.sin(a))
  const rad=rm*rr(1.03,1.16)
  if(rad>cap)continue
  const horiz=rnd()<0.5
  const w=horiz?Math.round(rr(180,320)):40,h=horiz?40:Math.round(rr(180,320))
  place({shape:'rect',x:Math.round(CX+Math.cos(a)*rad-w/2),y:Math.round(CY+Math.sin(a)*rad-h/2),w,h},'ruins','ruin')
}
// 外环荒石
for(let i=0;i<12;i++){
  const a=rr(-Math.PI,Math.PI),rm=ringR(RING_MID,a)
  const cap=Math.min(
    Math.abs(Math.cos(a))<1e-6?Infinity:(Math.cos(a)>0?MAP-230-CX:230-CX)/Math.cos(a),
    Math.abs(Math.sin(a))<1e-6?Infinity:(Math.sin(a)>0?MAP-230-CY:230-CY)/Math.sin(a))
  const rad=rm*rr(1.03,1.20)
  if(rad>cap)continue // 夹到边距会排成沿图边的一条直线，看着比没有更假
  place({shape:'circle',x:Math.round(CX+Math.cos(a)*rad),y:Math.round(CY+Math.sin(a)*rad),r:Math.round(rr(26,54))},'ruins','rock')
}

// ═══ 校验：泛洪零孤岛 / 巡逻圆 / 环归属 ═══
const hits=(o,x0,y0,x1,y1,pad)=>{
  if(o.shape==='rect')return x0<o.x+o.w+pad&&x1>o.x-pad&&y0<o.y+o.h+pad&&y1>o.y-pad
  const nx=Math.max(x0,Math.min(o.x,x1)),ny=Math.max(y0,Math.min(o.y,y1)),R=o.r+pad
  return (o.x-nx)**2+(o.y-ny)**2<R*R}
// 出生点四个正方向的通畅性。**按网格判，不按连续判**——寻路认的是
// walkGrid（膨胀 16 再量化到 32px 格），障碍只要探进格子 2 px 整格就废，
// 连续判定看着还有 14 px 余量，寻路却已经绕路了。差这一点的后果是
// 「往正南走」在测试里朝向变成 0：第一个 waypoint 被挤到了侧面。
{
  const g0=bake(O)
  for(const [dx,dy,name] of [[1,0,'正东'],[-1,0,'正西'],[0,-1,'正北'],[0,1,'正南']]){
    for(let d=20;d<=300;d+=16){  // 300 是测试里「往某个方向走一段」用的距离
      const cx=Math.floor((CX+dx*d)/CELL), cy=Math.floor((CY+dy*d)/CELL)
      if(g0[cy*GRID+cx]===0){console.log(`  ⚠ 出生点${name} ${d}px 处的格子在 walkGrid 里是废格`);break}
    }
  }
}

function bake(list){const g=new Uint8Array(GRID*GRID).fill(1)
  for(let cy=0;cy<GRID;cy++)for(let cx=0;cx<GRID;cx++){const x0=cx*CELL,y0=cy*CELL
    for(const o of list)if(hits(o,x0,y0,x0+CELL,y0+CELL,PLAYER_R)){g[cy*GRID+cx]=0;break}}
  return g}
const DX=[1,1,0,-1,-1,-1,0,1],DY=[0,1,1,1,0,-1,-1,-1]
function flood(g){const w=(cx,cy)=>cx>=0&&cy>=0&&cx<GRID&&cy<GRID&&g[cy*GRID+cx]===1
  const sc=Math.floor(CX/CELL),sr=Math.floor(CY/CELL)
  const seen=new Uint8Array(GRID*GRID),q=[sr*GRID+sc];seen[q[0]]=1
  for(let h=0;h<q.length;h++){const c=q[h],x=c%GRID,y=(c-x)/GRID
    for(let k=0;k<8;k++){const nx=x+DX[k],ny=y+DY[k]
      if(!w(nx,ny))continue
      if(k%2===1&&(!w(nx,y)||!w(x,ny)))continue
      const ni=ny*GRID+nx;if(seen[ni])continue;seen[ni]=1;q.push(ni)}}
  return {seen,reach:q.length,walk:g.reduce((a,v)=>a+v,0)}}

/**
 * 消孤岛：优先**填平**而不是删障碍——删掉的往往正是手摆的地标。
 * 把不可达的空格用一小块石头盖住，那格就从「孤岛」变成「实心」，
 * 视觉上也就是墙角楔了块碎石。填完再泛洪，最多迭代 8 轮。
 */
let list=O.slice()
for(let pass=0;pass<8;pass++){
  const f=flood(bake(list))
  if(f.reach===f.walk)break
  const g2=bake(list)
  const orphans=[]
  for(let i=0;i<GRID*GRID;i++) if(g2[i]===1&&!f.seen[i]) orphans.push(i)
  if(!orphans.length)break
  let added=0
  for(const i of orphans){
    const cx=i%GRID,cy=(i-cx)/GRID
    const o={shape:'rect',x:cx*CELL,y:cy*CELL,w:CELL,h:CELL,
      want:ringAt(cx*CELL+CELL/2,cy*CELL+CELL/2),tag:'fill'}
    if(!spawns.every(sp=>surfDist(o,sp.x,sp.y)>=CLEAR)){
      console.log(`  ⚠ 孤岛格 (${cx},${cy}) 离刷怪点太近，填不了`);continue}
    list.push(o);added++
  }
  console.log(`  第 ${pass+1} 轮填平 ${added} 个孤岛格（共 ${orphans.length}）`)
  if(!added)break
}

const g=bake(list),f=flood(g)
const bad=[]
if(f.reach!==f.walk)bad.push(`孤岛：可达 ${f.reach} / 可通行 ${f.walk}`)
const walkAt=(cx,cy)=>cx>=0&&cy>=0&&cx<GRID&&cy<GRID&&g[cy*GRID+cx]===1
const WANT={zhuyeqing:'bamboo',xiaomihou:'creek',hongdiao:'ruins'}
for(const sp of spawns){
  const c={cx:Math.floor(sp.x/CELL),cy:Math.floor(sp.y/CELL)}
  if(!walkAt(c.cx,c.cy)||!f.seen[c.cy*GRID+c.cx])bad.push(`${sp.id} 不可达`)
  const r=ringAt(sp.x,sp.y)
  if(r!==WANT[sp.type])bad.push(`${sp.id} ${sp.type} 落在 ${r}`)
  for(let i=0;i<720;i++){const a=i/720*Math.PI*2
    const px=sp.x+Math.cos(a)*PATROL,py=sp.y+Math.sin(a)*PATROL
    if(px<MOB_R||py<MOB_R||px>MAP-MOB_R||py>MAP-MOB_R){bad.push(`${sp.id} 巡逻圆出图`);break}
    let h=null;for(const o of list)if(hits(o,px,py,px,py,MOB_R)){h=o;break}
    if(h){bad.push(`${sp.id} 巡逻圆撞 ${h.tag}@(${h.x},${h.y})`);break}
    const cc={cx:Math.floor(px/CELL),cy:Math.floor(py/CELL)}
    if(!walkAt(cc.cx,cc.cy)){bad.push(`${sp.id} 巡逻圆落废格 @${Math.round(a/D)}°`);break}}
}
for(const o of list){const c=o.shape==='circle'?{x:o.x,y:o.y}:{x:o.x+o.w/2,y:o.y+o.h/2}
  const r=ringAt(c.x,c.y);if(r!==o.want)bad.push(`${o.tag}@(${o.x},${o.y}) 落在 ${r} 应 ${o.want}`)}

console.log(`障碍 ${list.length} 个 / 挡 ${GRID*GRID-f.walk} 格（${((GRID*GRID-f.walk)/(GRID*GRID)*100).toFixed(1)}%）`)
console.log('内环半径 '+[0,90,180,270].map(d=>Math.round(ringR(RING_INNER,d*D))).join('/')+'  中环 '+[0,90,180,270].map(d=>Math.round(ringR(RING_MID,d*D))).join('/'))
if(bad.length){console.log(`❌ ${bad.length} 处：`);bad.slice(0,20).forEach(b=>console.log('  -',b));process.exit(1)}
console.log('✅ 全部约束通过\n')

// ── 输出 ──
const byTag={}
for(const o of list)(byTag[o.tag]??=[]).push(o)
const fmt=o=>o.shape==='circle'
  ?`    { shape: 'circle', x: ${o.x}, y: ${o.y}, r: ${o.r} },`
  :`    { shape: 'rect', x: ${o.x}, y: ${o.y}, w: ${o.w}, h: ${o.h} },`
const TITLE={village:'中心村：不规则院落，南 / 东北 / 西各留一个口子',
  bamboo:'内环 竹林：西南密、东北疏，丛径 30~58 不等',
  creek:'中环 溪流：西北蜿蜒到东南的一段弧，中间留浅滩',
  rock:'卵石 / 荒石',ruin:'外环 古迹：西北一隅成群的城角，其余零散'}
TITLE.wall='地标：沿古迹带切向铺开的城墙残段，中间留城门豁口'
TITLE.fill='填平墙角孤岛的碎石（不填这几格泛洪就不是零孤岛）'
const order=['village','bamboo','creek','rock','wall','ruin','fill']
const missing=Object.keys(byTag).filter(t=>!order.includes(t))
if(missing.length)throw new Error('打印漏了 tag: '+missing.join(','))
for(const t of order)
  if(byTag[t])console.log(`    // ── ${TITLE[t]} ──\n`+byTag[t].map(fmt).join('\n'))
console.log(`\n// 合计 ${list.length} 个障碍`)
console.log('\n// ── MOB_SPAWNS ──')
for(const sp of spawns)console.log(`  { id: '${sp.id}', type: '${sp.type}', x: ${sp.x}, y: ${sp.y} },  // 距中心 ${Math.round(Math.hypot(sp.x-CX,sp.y-CY))}`)
