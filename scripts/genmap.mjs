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
  MOB_R, PLAYER_R, RING_INNER, RING_MID, RING_OUTER,
} from '../shared/constants.ts'
import { ringAt, ringRadiusAt } from '../shared/map.ts'

const GRID = MAP / CELL
const PATROL = 120
/** 障碍表面到刷怪点的最小距离。为什么是 190 见 shared/map.ts 的注释 */
const CLEAR = 190

const ringR = ringRadiusAt

const D=Math.PI/180

/**
 * 这套布局最初是照着 2400 的图、内环 550 挑的，锚点记的是**绝对坐标**。
 * 图一放大那些坐标就全部落错带。`polar()` 把它们换算成
 * 「方位角 + 占该方位地带半径的比例」——换算完就与图的大小完全无关，
 * 改 MAP_W / RING_* 重跑即可，布局的形状原样跟着放大。
 */
const LEGACY_C=1200,LEGACY_INNER=550
const polar=(x,y)=>{const dx=x-LEGACY_C,dy=y-LEGACY_C,a=Math.atan2(dy,dx)
  return {a,f:Math.hypot(dx,dy)/ringR(LEGACY_INNER,a)}}
/** 内环里按比例定位：f=1 正好压在内环边界上 */
const atInner=(a,f)=>({x:CX+Math.cos(a)*ringR(RING_INNER,a)*f,y:CY+Math.sin(a)*ringR(RING_INNER,a)*f})

// ── 刷怪点：角度手挑（不均匀），距离按各自角度的地带宽度取比例 ──
// 图放大四倍之后 8 个点在图上稀得看不见，扩到 24 普通 + 6 守关精英。
// 角度仍然是手挑的、刻意不均匀 —— 均分一圈俯视下一眼就看得出是摆的
const SPEC=[
  // 一带 竹林。**f 不能太小**：内环标称半径从 1100 收到 750（为第四带腾地方）
  // 之后，f = 0.45 的点离中心只有 340，而巡逻半径 120 会一路撞进中心村的院墙
  ['m1','zhuyeqing',168,0.80],['m2','zhuyeqing',-34,0.86],['m3','zhuyeqing',77,0.72],
  ['m4','zhuyeqing',-97,0.70],['m5','zhuyeqing',131,0.62],['m6','zhuyeqing',22,0.66],
  ['m7','zhuyeqing',-158,0.58],['m8','zhuyeqing',48,0.92],
  // 中环 溪谷
  ['m9','xiaomihou',-126,0.34],['m10','xiaomihou',19,0.58],['m11','xiaomihou',104,0.80],
  ['m12','xiaomihou',-72,0.72],['m13','xiaomihou',151,0.62],['m14','xiaomihou',-11,0.28],
  ['m15','xiaomihou',66,0.44],['m16','xiaomihou',-172,0.55],
  // 外环 古迹 + 守关精英。
  //
  // **方位不能随便挑。** 古迹带在正东正西正南正北这种轴向上被图边挤没了
  // （半径 1900 × 1.26 = 2394 已经压在半图宽 2400 上），能塞下一个巡逻圆
  // 的只有四段：约 [-169,-122] / [-74,-21] / [41,90] / [131,151]。
  // 挑之前先跑一遍「cap/rm」的探针，别拍脑袋 —— 拍出来的十有八九落在缝里，
  // 生成器会直接抛「这个方位塞不进外环」。
  // 精英的 f 一律取高档（贴谷壁），普通的取低档，同一段里交错排开
  ['m17','hongdiao',-166,0.35],['e1','hongdiao',-152,0.92,true],
  ['m18','hongdiao',-138,0.55],['e4','hongdiao',-125,0.88,true],
  ['m19','hongdiao',-71,0.30],['e2','hongdiao',-57,0.90,true],
  ['m20','hongdiao',-43,0.60],['e6','hongdiao',-26,0.86,true],
  ['m21','hongdiao',44,0.25],['e3','hongdiao',58,0.95,true],
  ['m22','hongdiao',73,0.50],['m25','hongdiao',88,0.84],
  ['m23','hongdiao',133,0.40],['e5','hongdiao',141,0.90,true],['m24','hongdiao',150,0.70],
  // 四带 乱石岗。方位受的限制和外环那几个一样（能塞下巡逻圆的只有四段），
  // 但半径要更靠外 —— 它得落在乱石岗里，不能缩回古迹带
  ['s1','xiaohongzhu',-160,0.42],['s2','xiaohongzhu',-131,0.55],
  ['s3','xiaohongzhu',-66,0.48],['s4','xiaohongzhu',-34,0.60],
  ['s5','xiaohongzhu',50,0.45],['s6','xiaohongzhu',80,0.58],
  ['s7','xiaohongzhu',137,0.50],['s8','xiaohongzhu',147,0.35],
]
const spawns=SPEC.map(([id,type,deg,f,elite])=>{const a=deg*D
  const ri=ringR(RING_INNER,a),rm=ringR(RING_MID,a)
  let d
  if(type==='zhuyeqing')d=ri*f
  else if(type==='xiaomihou')d=ri+(rm-ri)*f
  else if(type==='xiaohongzhu'){
    // 乱石岗：从外环边界往图边之间取比例。cap 是「巡逻圆离图边还剩 MARGIN」
    const MARGIN=210
    const ro=ringR(RING_OUTER,a)
    const cap=Math.min(
      Math.abs(Math.cos(a))<1e-6?Infinity:(Math.cos(a)>0?MAP-MARGIN-CX:MARGIN-CX)/Math.cos(a),
      Math.abs(Math.sin(a))<1e-6?Infinity:(Math.sin(a)>0?MAP-MARGIN-CY:MARGIN-CY)/Math.sin(a))
    if(cap<ro*1.08)throw new Error(`${id} 这个方位的乱石岗太窄：cap=${Math.round(cap)} 外环 ${Math.round(ro)}`)
    d=ro*1.04+(cap-ro*1.04)*f
  }
  else {
    // 外环：标称在中环外侧一点，但要保证半径 120 的巡逻圆离图边还有余量。
    // 精英再往外压一档，读作「守在谷口」
    const MARGIN=210
    const cap=Math.min(
      Math.abs(Math.cos(a))<1e-6?Infinity:(Math.cos(a)>0?MAP-MARGIN-CX:MARGIN-CX)/Math.cos(a),
      Math.abs(Math.sin(a))<1e-6?Infinity:(Math.sin(a)>0?MAP-MARGIN-CY:MARGIN-CY)/Math.sin(a))
    // 精英**顶到 cap**：cap 就是「巡逻圆离图边还剩 MARGIN」的那个半径，
    // 顶上去等于把它们贴在谷壁上。tests/elite.test.ts 的「离图边 210~300」
    // 守的正是这条 —— 精英是「往外走的理由」，缩在带子中间就没有那个理由了。
    // f 在这里不参与，1.8 是个够大的数，保证 cap 那一支一定生效
    const ro=ringR(RING_OUTER,a)
    // 精英**顶到 cap**，也就是贴在谷壁上 —— 那已经是第四带（乱石岗）了。
    // 普通红貂留在三带（古迹），在中环与外环之间按 f 取比例
    d=elite?Math.min(ro*1.8,cap):rm+(ro-rm)*(0.15+f*0.7)
    if(!elite&&d>cap)throw new Error(`${id} 这个方位塞不进古迹带：cap=${Math.round(cap)} < ${Math.round(d)}，把 f 调小或把角度挪向对角线`)
    if(elite&&d<ro*1.02)throw new Error(`${id} 这个方位没有乱石岗：cap=${Math.round(cap)} < 外环 ${Math.round(ro)}`)
  }
  const sp={id,type,x:Math.round(CX+Math.cos(a)*d),y:Math.round(CY+Math.sin(a)*d)}
  if(elite)sp.elite=true
  return sp})
// 刷怪点之间也要留开：两个巡逻圆叠在一起时两窝怪会一直互相推挤。
// 一次报全部，不是撞见一对就抛 —— 一对一对地改要重跑十几遍
{
  const clash=[]
  for(let i=0;i<spawns.length;i++)for(let j=i+1;j<spawns.length;j++){
    const d=Math.hypot(spawns[i].x-spawns[j].x,spawns[i].y-spawns[j].y)
    if(d<PATROL*2+MOB_R*2)clash.push(`${spawns[i].id} × ${spawns[j].id} 相距 ${Math.round(d)}`)
  }
  if(clash.length){console.log('❌ 巡逻圆重叠：');clash.forEach(c=>console.log('  -',c));process.exit(1)}
}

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
 * 出生点四条正方向 300 px 通道的净空。
 *
 * 「出生点四个正方向 300px 内在 walkGrid 里没有废格」是 tests/map.test.ts 的
 * 一条硬约束（一出生就有两个方向贴着墙手感很差，而且「往某个方向走一段」
 * 那几个用例会直接挂）。中心村的六块是照着这条摆的，但**竹丛是随机撒的**，
 * 偶尔会有一两株落进通道 —— 上一版靠事后打印一条警告，得手工回去调锚点。
 *
 * 余量 70 = PLAYER_R(16) + 格对角(45) 再留一点：walkGrid 认的是整格作废，
 * 连续判定看着还有十几 px，格子已经废了。
 */
const CORRIDOR=300,CORRIDOR_CLEAR=70
function corridorClear(o){
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])
    for(let d=0;d<=CORRIDOR;d+=16)
      if(surfDist(o,CX+dx*d,CY+dy*d)<CORRIDOR_CLEAR)return false
  return true
}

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
      // 中心村外围留一圈空场。村子自己那六块是院落（tag=village，只避 60），
      // 别的东西一律离出生点 400 px 开外 —— 一个村坐在一片林子里，村口该有块空地。
      // 这条同时保证了「从出生点朝**任意**方向走 300 px 都通」，
      // 而上面那条四正方向通道只管四条线（斜着走 100 px 撞上自家谷仓是对的，
      // 那是院落该有的样子）
      if(surfDist(cur,CX,CY)<(tag==='village'?60:400))return why('压到中心村外围的空场')
      if(!corridorClear(cur))return why('压到出生点四条正方向通道')
      push(cur,want,tag);return true
    }
    const dx=c.x-worst.x,dy=c.y-worst.y,d=Math.hypot(dx,dy)||1
    cur=move(cur,(dx/d)*(worstGap+12),(dy/d)*(worstGap+12))
  }
  if(process.env.WHY)console.log(`  ✗ ${tag} 推 24 次仍撞刷怪点净空`)
  return false
}

// ═══ 1. 中心村：不规则院落，缺口开在不整齐的方位 ═══
// 坐标记的是**相对出生点的偏移**，而且**不随图放大而缩放**：房子该是房子那么大。
// 图变大之后村子在图上占的比例变小，那本来就是对的 —— 一个村坐在一片大谷地里
//
// ⚠ 三个偏移比 2400 那一版各挪开了 16 px（西墙与东短墙的 dy 40→56、
// 东南长屋的 dx 40→56）。原因是**出生点与寻路格的对齐关系变了**：
// CENTER = 1200 时 1200/32 = 37.5，出生点落在格心；CENTER = 2400 时
// 2400/32 = 75 整，出生点落在格角。同一套偏移下，往正东正西正南的射线
// 因此各自换了一列格子，而 walkGrid 是按 PLAYER_R 膨胀再整格作废的 ——
// 连续判定看着还有十几 px 余量，格子已经废了。
// 「出生点四个正方向 300px 内没有废格」是 tests/map.test.ts 的一条硬约束
for(const [dx,dy,w,h] of [
  [-176,-170,120,74],   // 西北 屋舍
  [-176,  56, 64,130],  // 西 夯土墙（偏长）
  [  62,-184, 78, 96],  // 东北 谷仓
  [ 100,  56, 56, 76],  // 东 短墙
  [  56,  90,140, 58],  // 东南 长屋
  [-110, 100, 74, 70],  // 南 灶房
]) push({shape:'rect',x:CX+dx,y:CY+dy,w,h},'bamboo','village')

// ═══ 2. 竹林：西南连成一片，其余零散单株 ═══
// 丛心手挑，不成规律；每个丛心带的株数也不同。
// 前十个是 2400 那一版的锚点（绝对坐标，经 polar 换算），后面几个是图放大
// 之后补的 —— 四倍面积配原来那二十株竹子，走半天看不见一丛
const BAMBOO_LEGACY=[
  [830,1440,4,80],[960,1520,3,75],[720,1180,3,85],  // 西南 一大片
  [1560,1120,2,70],[1470,860,2,65],                  // 东北 两小簇
  [1180,760,1,0],[1690,1320,1,0],[900,880,1,0],      // 零散单株
  [1350,1560,2,60],[1620,1480,1,0],
]
/** [方位角°, 占内环半径的比例, 株数, 撒开半径（占内环半径的比例）] */
const BAMBOO_EXTRA=[
  [-70,0.42,4,0.08],[-20,0.74,3,0.07],[8,0.30,2,0.05],
  [45,0.66,4,0.09],[92,0.52,3,0.06],[118,0.86,3,0.08],
  [-105,0.78,3,0.07],[-145,0.55,2,0.06],[-175,0.68,3,0.07],
  [140,0.32,2,0.05],[62,0.22,1,0],[-48,0.20,1,0],
  [-58,0.88,4,0.08],[-30,0.50,3,0.06],[15,0.86,4,0.09],
  [30,0.42,2,0.05],[74,0.72,3,0.07],[108,0.34,2,0.06],
  [126,0.62,4,0.08],[155,0.88,3,0.07],[-120,0.36,2,0.05],
  [-160,0.86,3,0.08],[-136,0.68,3,0.07],[-88,0.60,3,0.06],
  [-8,0.62,2,0.05],[52,0.30,1,0],[86,0.90,2,0.06],
]
const clumps=[
  ...BAMBOO_LEGACY.map(([bx,by,n,sp])=>{const p=polar(bx,by)
    return {a:p.a,f:p.f,n,sp:sp/ringR(LEGACY_INNER,p.a)}}),
  ...BAMBOO_EXTRA.map(([deg,f,n,sp])=>({a:deg*D,f,n,sp})),
]
for(const c of clumps){
  const base=atInner(c.a,c.f)
  const spread=c.sp*ringR(RING_INNER,c.a)
  for(let k=0;k<c.n;k++){
    const o={shape:'circle',
      x:Math.round(base.x+(k?rr(-spread,spread):0)),
      y:Math.round(base.y+(k?rr(-spread,spread):0)),
      r:Math.round(rr(28,58))}
    // 推挤之后容易叠成重影，同类之间留一点间距
    const dup=O.some(q=>q.tag==='bamboo'&&Math.hypot(q.x-o.x,q.y-o.y)<(q.r+o.r)*0.65)
    if(!dup)place(o,'bamboo','bamboo')
  }
}

// ═══ 3. 主溪：一段弧形水道，中间留浅滩；不成环所以切不断地图 ═══
// 段数从 13 加到 24：中环半径翻倍之后同样的角度跨度是两倍弧长，
// 还按 13 段铺会段段之间断开，读作一串水塘而不是一条溪
const CREEK_N=24
for(let i=0;i<CREEK_N;i++){
  const t=i/(CREEK_N-1)
  const a=(-158+t*128)*D
  const ri=ringR(RING_INNER,a),rm=ringR(RING_MID,a)
  const rad=ri+(rm-ri)*(0.40+0.16*Math.sin(t*7.5+1.1))
  const x=CX+Math.cos(a)*rad,y=CY+Math.sin(a)*rad
  if(i===9||i===10||i===11)continue // 浅滩：过得去的口子（段数一多，口子也要跟着宽）
  const horiz=Math.abs(Math.cos(a))>Math.abs(Math.sin(a))
  const w=horiz?Math.round(rr(160,250)):Math.round(rr(34,48))
  const h=horiz?Math.round(rr(34,48)):Math.round(rr(160,250))
  place({shape:'rect',x:Math.round(x-w/2),y:Math.round(y-h/2),w,h},'creek','creek')
}
// 支流一小段，方位与主溪无关。三条 → 七条：中环的面积也是四倍
for(const [deg,len,f] of [
  [62,190,0.55],[96,160,0.55],[140,210,0.55],
  [-6,230,0.38],[-88,180,0.66],[176,200,0.44],[28,170,0.78],
]){
  const a=deg*D,ri=ringR(RING_INNER,a),rm=ringR(RING_MID,a)
  const rad=ri+(rm-ri)*f
  const horiz=Math.abs(Math.cos(a))>Math.abs(Math.sin(a))
  const w=horiz?len:42,h=horiz?42:len
  place({shape:'rect',x:Math.round(CX+Math.cos(a)*rad-w/2),y:Math.round(CY+Math.sin(a)*rad-h/2),w,h},'creek','creek')
}
// 溪边卵石
for(let i=0;i<44;i++){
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
// 零散残墙：角度不均，半径夹进图内而不是直接丢。10 段 → 22 段
for(const deg of [
  10,54,128,161,238,266,301,338,190,80,
  25,68,96,113,145,176,207,222,251,284,317,352,
  4,18,33,47,61,89,104,121,137,153,169,183,
  198,214,229,245,259,274,292,309,325,345,
]){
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
for(let i=0;i<52;i++){
  const a=rr(-Math.PI,Math.PI),rm=ringR(RING_MID,a)
  const cap=Math.min(
    Math.abs(Math.cos(a))<1e-6?Infinity:(Math.cos(a)>0?MAP-230-CX:230-CX)/Math.cos(a),
    Math.abs(Math.sin(a))<1e-6?Infinity:(Math.sin(a)>0?MAP-230-CY:230-CY)/Math.sin(a))
  const rad=rm*rr(1.03,1.20)
  if(rad>cap)continue // 夹到边距会排成沿图边的一条直线，看着比没有更假
  place({shape:'circle',x:Math.round(CX+Math.cos(a)*rad),y:Math.round(CY+Math.sin(a)*rad),r:Math.round(rr(26,54))},'ruins','rock')
}

// ═══ 5. 乱石岗：谷壁脚下崩落的碎石带 ═══
// 这一带的语言只有一种：**石头**，而且是成堆的。断墙、竹丛、水一件都不该有
// ——那些都意味着「有人来过」。石堆按「一大带几小」摆，读作一次崩塌，
// 而不是均匀撒的圆点
{
  const MARGIN=170
  const capAt=a=>Math.min(
    Math.abs(Math.cos(a))<1e-6?Infinity:(Math.cos(a)>0?MAP-MARGIN-CX:MARGIN-CX)/Math.cos(a),
    Math.abs(Math.sin(a))<1e-6?Infinity:(Math.sin(a)>0?MAP-MARGIN-CY:MARGIN-CY)/Math.sin(a))
  for(let i=0;i<46;i++){
    const a=rr(-Math.PI,Math.PI)
    const ro=ringR(RING_OUTER,a),cap=capAt(a)
    if(cap<ro*1.06)continue      // 这个方位的乱石岗被图边挤没了
    const rad=ro+(cap-ro)*rr(0.08,0.92)
    const bx=CX+Math.cos(a)*rad,by=CY+Math.sin(a)*rad
    // 一大带二到四小
    const n=1+Math.floor(rr(2,5))
    for(let k=0;k<n;k++){
      const R=k===0?Math.round(rr(46,78)):Math.round(rr(20,40))
      const sp=k===0?0:rr(60,130)
      const ax=k===0?rr(-Math.PI,Math.PI):0
      place({shape:'circle',
        x:Math.round(bx+(k?Math.cos(ax+k*2.1)*sp:0)),
        y:Math.round(by+(k?Math.sin(ax+k*2.1)*sp:0)),
        r:R},'scree','scree')
    }
  }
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
      if(g0[cy*GRID+cx]===0){
        // 报出**是谁**挡的：只说「有废格」的话得手算一遍格子边界才知道该挪哪个
        const x0=cx*CELL,y0=cy*CELL
        const who=O.find(o=>hits(o,x0,y0,x0+CELL,y0+CELL,PLAYER_R))
        console.log(`  ⚠ 出生点${name} ${d}px 处是废格 —— ${who?`${who.tag}@(${who.x},${who.y})`:'?'}`);break}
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
// 精英守在谷口，那是第四带；普通怪按种类对应前三带
const WANT={zhuyeqing:'bamboo',xiaomihou:'creek',hongdiao:'ruins',xiaohongzhu:'scree'}
for(const sp of spawns){
  const c={cx:Math.floor(sp.x/CELL),cy:Math.floor(sp.y/CELL)}
  if(!walkAt(c.cx,c.cy)||!f.seen[c.cy*GRID+c.cx])bad.push(`${sp.id} 不可达`)
  const r=ringAt(sp.x,sp.y)
  const want=sp.elite?'scree':WANT[sp.type]
  if(r!==want)bad.push(`${sp.id} ${sp.type}${sp.elite?'(精英)':''} 落在 ${r} 应 ${want}`)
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

// ═══ 驿站 ═══
// 图放大到 4800 之后横穿全图要 22 秒，「往外走」变成了一段真正的路程。
// 驿站是给这段路程配的解法：走近过就解锁，之后在任一驿站前花五铢直达。
//
// 位置定在**地带边界外侧一点**（× 1.04），读作「谷口」——界碑立在同一条线上，
// 一块碑加一座驿站是同一个地标的两半。方位挑的是刷怪点让出来的空档。
//
// 四条约束，和刷怪点同一套机器验：格子可通行、从中心村可达、离任何刷怪点
// 的巡逻圆还有余量（不然驿站会被一窝怪守着）、ringAt 与它自称的地带一致。
const WAY_CLEAR=PATROL+220
/** 两座驿站之间至少隔这么远。挨在一起的两座等于只有一座 */
const WAY_APART=600
/** 一个坐标能不能立驿站。四条一起看，任何一条不成立就换个位置 */
function wayOk(x,y,ring){
  const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL)
  if(!walkAt(cx,cy)||!f.seen[cy*GRID+cx])return false
  if(ringAt(x,y)!==ring)return false
  for(const sp of spawns)if(Math.hypot(x-sp.x,y-sp.y)<WAY_CLEAR)return false
  // 离障碍留出 PLAYER_R + 40：驿站碑本身不参与碰撞，但**贴着墙的碑走不到跟前**
  for(const o of list)if(surfDist(o,x,y)<PLAYER_R+40)return false
  // 离已经立好的碑也要拉开。放在搜索里判而不是事后校验 ——
  // 事后校验只会告诉你「挤了」，搜索里判会自己挑一个不挤的位置
  for(const w of stations)if(Math.hypot(x-w.x,y-w.y)<WAY_APART)return false
  return true
}
/**
 * 在标称方位附近**搜**一个能立碑的位置，而不是写死一个坐标。
 * 写死的那一版十个里有九个撞刷怪点或贴着残墙 —— 地形是生成出来的，
 * 手挑的坐标没有理由正好落在空地上。搜索按「离标称方位越近越好」排序，
 * 所以出来的位置仍然大致在想要的那个方向上。
 */
function findStation(id,name,base,nominalDeg,ring){
  const cands=[]
  // **偏角优先**：先把 dd 从 0 往外扫，一旦这个偏角上有解就停。
  // 上一版的 break 只跳出了 sgn 那一层，dd 会一直扫到 44°，再按 k 排序 ——
  // 结果是「最靠内的那一档」赢过「离标称方位最近」，碑被甩出去几十度，
  // 两座驿站因此挤到 197 px。踩过。
  outer: for(let dd=0;dd<=44;dd++){
    for(const sgn of dd===0?[1]:[1,-1]){
      const a=(nominalDeg+sgn*dd)*D
      // k 的上界给到 1.75 而不是 1.30：带宽本身由 wayOk 里的 ringAt 守着
      // （越界会落进下一带，直接判否），所以放宽只是让搜索有更多位置可挑。
      // 收得太紧的后果是「这个方位 44° 内找不到能立碑的位置」
      for(let k=1.02;k<=1.75001;k+=0.01){
        const x=Math.round(CX+Math.cos(a)*ringR(base,a)*k)
        const y=Math.round(CY+Math.sin(a)*ringR(base,a)*k)
        if(wayOk(x,y,ring))cands.push({id,name,x,y,ring,dd,k})
      }
    }
    if(cands.length)break outer
  }
  if(!cands.length){bad.push(`驿站 ${id} 在 ${nominalDeg}° 附近 44° 内找不到能立碑的位置`);return null}
  cands.sort((p,q)=>p.k-q.k)
  return cands[0]
}
const stations=[]
{
  // 中心村驿：出生点周围找一个空位。它就该在村里，不走极坐标那一套
  let cun=null
  for(let r=170;r<=320&&!cun;r+=10)for(let deg=0;deg<360&&!cun;deg+=5){
    const a=deg*D,x=Math.round(CX+Math.cos(a)*r),y=Math.round(CY+Math.sin(a)*r)
    if(wayOk(x,y,'bamboo'))cun={id:'cun',name:'中心村驿',x,y,ring:'bamboo'}
  }
  if(!cun)bad.push('驿站 cun 在中心村周围找不到位置')
  else stations.push(cun)
}
for(const [id,deg] of [['xigu1',-135],['xigu2',-38],['xigu3',62],['xigu4',158]]){
  const w=findStation(id,'溪谷',RING_INNER,deg,'creek');if(w)stations.push(w)
}
for(const [id,deg] of [['guji1',-145],['guji2',-30],['guji3',80],['guji4',165]]){
  const w=findStation(id,'古迹',RING_MID,deg,'ruins');if(w)stations.push(w)
}
/**
 * 名字里的方位按**最终坐标**算，不按标称方位算。
 * 搜索会把碑挪出去几十度，写死「溪谷西驿」而它其实在西北，
 * 玩家照着名字找路会走错 —— 名字是导航信息，不是标签。
 */
const DIRS=['东','东南','南','西南','西','西北','北','东北']
for(const w of stations){
  if(w.id==='cun')continue
  const a=Math.atan2(w.y-CY,w.x-CX)
  const k=Math.round(((a/D)+360)%360/45)%8
  w.name=`${w.name}${DIRS[k]}驿`
}
{
  const names=new Set()
  for(const w of stations){
    if(names.has(w.name))bad.push(`两座驿站重名：${w.name}`)
    names.add(w.name)
  }
}
// 兜底校验（搜索里已经判过一次，这里是「万一」）
for(let i=0;i<stations.length;i++)for(let j=i+1;j<stations.length;j++){
  const d=Math.hypot(stations[i].x-stations[j].x,stations[i].y-stations[j].y)
  if(d<WAY_APART)bad.push(`驿站 ${stations[i].id} × ${stations[j].id} 只隔 ${Math.round(d)}`)
}

// ═══ 采集点 ═══
// 四带各一样东西，各 11 处。约束比驿站松（它们只是地上的一丛草 / 一块矿）：
// 格子可通行、从中心村可达、地带对得上、别落在刷怪点的巡逻圆里、
// 也别贴着驿站碑（那儿本来就有人站着）
const NODE_KIND = { bamboo: 'zhusun', creek: 'lugen', ruins: 'canyu', scree: 'chitiekuang' }
const NODE_CLEAR = PATROL + 60
const nodes = []
{
  const okAt = (x, y, ring) => {
    const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL)
    if (!walkAt(cx, cy) || !f.seen[cy * GRID + cx]) return false
    if (ringAt(x, y) !== ring) return false
    if (Math.hypot(x - CX, y - CY) < 260) return false        // 村里不长笋
    for (const sp of spawns) if (Math.hypot(x - sp.x, y - sp.y) < NODE_CLEAR) return false
    for (const w of stations) if (Math.hypot(x - w.x, y - w.y) < 150) return false
    for (const o of list) if (surfDist(o, x, y) < PLAYER_R + 26) return false
    for (const n of nodes) if (Math.hypot(x - n.x, y - n.y) < 260) return false
    return true
  }
  for (const ring of ['bamboo', 'creek', 'ruins', 'scree']) {
    let made = 0
    for (let tries = 0; tries < 6000 && made < 11; tries++) {
      const x = Math.round(rr(140, MAP - 140))
      const y = Math.round(rr(140, MAP - 140))
      if (!okAt(x, y, ring)) continue
      nodes.push({ id: `${NODE_KIND[ring]}${made + 1}`, item: NODE_KIND[ring], x, y, ring })
      made++
    }
    if (made < 11) bad.push(`${ring} 带只摆下 ${made} 个采集点（要 11）`)
  }
}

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
  rock:'卵石 / 荒石',ruin:'三带 古迹：西北一隅成群的城角，其余零散',
  scree:'四带 乱石岗：谷壁脚下崩落的碎石，一大带几小'}
TITLE.wall='地标：沿古迹带切向铺开的城墙残段，中间留城门豁口'
TITLE.fill='填平墙角孤岛的碎石（不填这几格泛洪就不是零孤岛）'
const order=['village','bamboo','creek','rock','wall','ruin','scree','fill']
const missing=Object.keys(byTag).filter(t=>!order.includes(t))
if(missing.length)throw new Error('打印漏了 tag: '+missing.join(','))
for(const t of order)
  if(byTag[t])console.log(`    // ── ${TITLE[t]} ──\n`+byTag[t].map(fmt).join('\n'))
console.log(`\n// 合计 ${list.length} 个障碍`)
console.log('\n// ── MOB_SPAWNS ──')
for(const sp of spawns)console.log(`  { id: '${sp.id}', type: '${sp.type}', x: ${sp.x}, y: ${sp.y}${sp.elite?', elite: true':''} },  // 距中心 ${Math.round(Math.hypot(sp.x-CX,sp.y-CY))}`)
console.log(`\n// MOB_COUNT = ${spawns.length}`)
console.log('\n// ── GATHER_NODES ──')
for (const n of nodes) console.log(`  { id: '${n.id}', item: '${n.item}', x: ${n.x}, y: ${n.y} },  // ${n.ring}`)
console.log('\n// ── WAYSTATIONS ──')
for(const w of stations)console.log(`  { id: '${w.id}', name: '${w.name}', x: ${w.x}, y: ${w.y} },  // ${w.ring}，距中心 ${Math.round(Math.hypot(w.x-CX,w.y-CY))}`)
