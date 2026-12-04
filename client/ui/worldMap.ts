import {
  CENTER_X, CENTER_Y, MAP_H, MAP_W, RING_INNER, RING_MID, RING_OUTER,
} from '../../shared/constants'
import { GATHER_NODES } from '../../shared/gather'
import { MOBS, MOB_SPAWNS } from '../../shared/mobs'
import { NPCS } from '../../shared/npc'
import { WAYSTATIONS, type WaystationId } from '../../shared/waystation'
import { ITEMS } from '../../shared/items'
import type { ItemId } from '../../shared/types'
import type { TargetSpot } from '../../shared/domain/targetSpots'
import { ringAt, ringRadiusAt, type Terrain } from '../../shared/map'
import { weatherAt, weatherName } from '../../shared/weather'
import { dayPhase, dayTimeOf } from '../render/sky'
import { ZONE_FILL } from '../render/zoneColors'
import { zoneTitle } from './zoneBanner'

/**
 * 全屏世界地图的**排版**。和 hudLayout.ts 同一条规矩：纯数据，不碰 Phaser，
 * 所以「有没有跑出屏幕」「标签有没有压在一起」能直接单测。
 *
 * 为什么要有这块 UI：右上角那张小地图只有 168 px，而世界已经是 9600×9600、
 * 四带、九座驿站、四十四处采集点。168 px 上一座驿站是两个像素的菱形，
 * 名字一个都放不下 —— 「哪座驿站在哪」这件事读不出来，而那正是玩家最需要
 * 从地图上读到的东西。
 *
 * 小地图不动：它答的是「我现在在哪一带、附近有没有怪」，是**战斗中**的信息。
 * 全屏地图答的是「我要去哪、还有哪没去过」，是**决定下一步**的信息。
 * 两者是两个问题，合成一个会让常驻那张变得又大又吵。
 */

/** 地图四边留白。**给得比 HUD 多**：这块 UI 是全屏覆盖，四周要留出「盖住了」的感觉 */
const MARGIN = 56
/** 地图上方给标题与图例留的高度 */
const HEAD_H = 46

export interface MapLayout {
  /** 地图正方形的边长（像素）。世界是正方形的，所以这一个数就够 */
  size: number
  /** 左上角 */
  x: number
  y: number
  /** 标题那一行的基线 */
  titleY: number
  /**
   * 图例那一行的基线。**在地图上方**（标题之下）。
   *
   * 第一版放在地图下方，结果和屏幕底部的技能栏叠在一起 —— 技能栏离底边
   * 64 px，而地图块垂直居中之后底边正好落在那一带。挪到上方之后
   * 那一整条是空的（HUD 的面板在左上，标题居中，两者不冲突）。
   */
  legendY: number
  /**
   * 地图下方两行说明的基线。
   *
   * 第一行常驻，写中心村那三位在哪（木牌 / 货郎 / 铁匠在图上只有三个小三角，
   * 而中心村那一簇在图上只占十几个像素，三个名字写上去必然叠在一起）；
   * 第二行只在追踪着悬赏时出现，说清圈出来的是刷新点还是采集点。
   *
   * 放在**地图下方**不再有当初图例那个问题：全屏地图开着的时候整块屏幕
   * 压着一层 0.82 的暗罩，技能栏已经被盖住了，那一带是空的。
   */
  footY: number
  foot2Y: number
  /**
   * 两行说明的**左**缘。地图是居中的，这两行却靠屏幕左缘 —— 因为屏幕右下角
   * 那一排 DOM 任务栏（十一颗按钮，宽度接近半屏）是覆盖在 canvas 上的，
   * 暗罩盖不住它。跟着地图居中的话这两行正好被它压掉一半：拍图验过。
   * 触屏下任务栏被挪到左上，底部左缘同样是空的。
   */
  footX: number
}

/**
 * 按屏幕尺寸算这块 UI 的位置。
 *
 * 地图**必须是正方形**：巴郡东郊是 9600×9600，拉成长方形之后玩家读出来的
 * 「离哪条边近」就是错的（这和小地图不压 Y_SCALE 是同一条理由）。
 * 所以边长取「短边减去留白」，再在长边方向上居中。
 */
export function worldMapLayout(vw: number, vh: number): MapLayout {
  // 非有限/非正视口当 0：NaN 参与 min/max 链后整块排版变 NaN，
  // 负值参与 available 后 size/size-clamp 全部失真。
  // 正常尺寸这行是恒等变换（vw/vh 本就有限正数）。
  const W = Number.isFinite(vw) && vw > 0 ? vw : 0
  const H = Number.isFinite(vh) && vh > 0 ? vh : 0
  // 120 px 是常态下的下限（320×240 正好用它），但不能大过屏幕的硬边界：
  // 先按老公式取 preferred，再用 Math.min(W, H - HEAD_H) 收进屏幕，
  // 最后兜一道 1。这样 320×240 及以上的布局一个像素都不变，
  // 只有 120 px 真的放不下时才缩。
  const preferred = Math.max(120, Math.min(W, H) - MARGIN * 2 - HEAD_H)
  const available = Math.min(W, H - HEAD_H)
  const size = Math.max(1, Math.min(preferred, available))
  // 极矮窗口（1×1 这种，连标题那一条都放不下）里，标题带只能分到剩余高度。
  // 正常尺寸下 H - size 远大于 HEAD_H，head 恒为 HEAD_H，排版一个像素都不变。
  const head = Math.min(HEAD_H, Math.max(0, H - size))
  // 整块（标题 + 图例 + 地图）垂直居中，地图本体在下面
  const top = Math.round((H - size - head) / 2)
  const y = top + head
  const footY = y + size + 8
  const foot2Y = y + size + 24
  // 两行说明也要留在屏幕里：第二行顶到 H-12，第一行再压在它上面 16 px。
  // 再兜一道 0：1×1 里连第二行都放不下，坐标也不能变成负数。
  const clampedFoot2Y = Math.max(0, Math.min(foot2Y, H - 12))
  // 极矮窗口里 head 分不到 46px，legendY 的 -10 会把图例推到标题上方。
  // 有标题带可用时把它夹进 [0, y-1]，并让标题不越过图例；正常尺寸下 head=46，
  // 两者仍是 top+12 与 top+36，一个像素都不变。
  // 1×1 / 0×0 连一行都放不下：那里保留原来的负 legendY（既有测试钉住
  // 「legendY < y」这个纵序），只保证 titleY 不为负、坐标有限。
  const rawLegendY = Math.min(top + head - 10, y - 1)
  const legendY = y > 0 ? Math.max(0, rawLegendY) : rawLegendY
  const titleY = y > 0
    ? Math.min(Math.max(0, top + Math.min(12, head)), legendY)
    : Math.max(0, top + Math.min(12, head))
  return {
    size,
    x: Math.max(0, Math.round((W - size) / 2)),
    y,
    titleY,
    legendY,
    // 贴着地图底边下方 8 px。**留白只能给这么多**：窗口矮到 240 时地图本身
    // 已经贴着下界，底下只剩三十几像素放这两行
    footY: Math.max(0, Math.min(footY, clampedFoot2Y - 16)),
    foot2Y: clampedFoot2Y,
    footX: 12,
  }
}

/** 世界坐标 → 全屏地图上的像素。正投影，两轴同一个比例 */
export function toMap(wx: number, wy: number, l: MapLayout): { x: number; y: number } {
  // 坏快照里的非有限坐标会算出 NaN 像素，喂给 Graphics 静默画坏。
  // 逐轴退化成地图左上角：好坐标照常投影，坏的那个轴停在图边。
  const ox = Number.isFinite(l.x) ? l.x : 0
  const oy = Number.isFinite(l.y) ? l.y : 0
  const size = Number.isFinite(l.size) ? l.size : 0
  const x = Number.isFinite(wx) ? wx : 0
  const y = Number.isFinite(wy) ? wy : 0
  return { x: ox + (x / MAP_W) * size, y: oy + (y / MAP_H) * size }
}

/**
 * 全屏地图上「我」那个点的朝向须。**纯函数**：角度是非有限读数、长度非正时
 * 退化成零向量（不画 NaN）。小地图早就有朝向须，全屏图原来只是一个圆点 ——
 * 打开地图决定往哪走时读不出自己正朝哪边。世界地图是正投影，不压 Y_SCALE。
 */
export function facingRay(angle: number, len: number): { dx: number; dy: number } {
  if (!Number.isFinite(angle) || !Number.isFinite(len) || len <= 0) return { dx: 0, dy: 0 }
  return { dx: Math.cos(angle) * len, dy: Math.sin(angle) * len }
}

export interface MapMark {
  x: number
  y: number
  /** 显示的文字。空串 = 只画点不写字 */
  label: string
  kind: 'station' | 'station-unknown' | 'node' | 'elite' | 'self' | NpcMarkKind
}

/**
 * 中心村那三位。kind 直接沿用 `NpcDef.kind`（merchant / board / smith），
 * 不另起一套名字 —— 图上那三个标记和地面上那三个摊子是同一批东西。
 */
export type NpcMarkKind = 'merchant' | 'board' | 'smith'

/**
 * 三位各自的色号。**按各自的形体取色**：木牌是茅顶木板、货郎是红篷子
 * （见 index.html 里商店页那句「红篷子那个」）、铁匠是炉火旁的铁。
 * 图上只有三个小三角，颜色是唯一分得开它们的东西。
 */
export const NPC_COLOR: Record<NpcMarkKind, number> = {
  board: 0xd8b06a,
  merchant: 0xd8604c,
  smith: 0x8f9bb0,
}

/**
 * 图上要标的东西。
 *
 * **驿站一律列出，没踏勘过的画灰的**：藏起来的话玩家不知道世界上还有那几座，
 * 而列出来它同时是一张待办清单（这和驿站页的取舍一致）。
 *
 * 采集点**只画点、不写字**：四十四处，全写上名字整张图会糊成一片。
 * 点的颜色按产什么分，图例里说清哪个色是什么。
 *
 * 中心村的木牌、货郎、铁匠**新加的三个三角**同理不写字：三位都挤在离中心
 * 一百多像素的范围内，在图上是十几个像素，名字必然叠成一团（小窗口下更糟）。
 * 名字改由地图下方那一行常驻说明给出，见 MapLayout.footY。
 * 加它们的理由：接悬赏、买药、打造这三件事全在这一带，而在这之前，
 * 一张四千八的图上唯一被标出来的中心村设施是驿站碑。
 */
// 采集点/精英/NPC 的坐标与文案都是静态的，每帧重建这 53 个对象是纯浪费。
// 画法（worldMapView）只读这些字段，所以模块加载时建一次即可复用。
const NODE_MARKS: readonly MapMark[] = Object.freeze(
  GATHER_NODES.map((n) => Object.freeze({ x: n.x, y: n.y, label: '', kind: 'node' } as MapMark)),
)
const ELITE_MARKS: readonly MapMark[] = Object.freeze(
  MOB_SPAWNS.filter((s) => s.elite)
    .map((s) => Object.freeze({ x: s.x, y: s.y, label: '', kind: 'elite' } as MapMark)),
)
const NPC_MARKS: readonly MapMark[] = Object.freeze(
  NPCS.map((n) => Object.freeze({ x: n.x, y: n.y, label: '', kind: n.kind } as MapMark)),
)

export function mapMarks(visited: readonly string[], selfX: number, selfY: number): MapMark[] {
  // visited 来自快照的 self.visited，纯函数不该假设它一定是数组：坏快照里
  // 一句 visited.includes 就会抛，整张地图连带 HUD 一起白屏。退化成空 = 全灰
  const seen = Array.isArray(visited) ? visited : []
  const out: MapMark[] = [...NODE_MARKS as MapMark[]]
  for (const w of WAYSTATIONS) {
    out.push({
      x: w.x,
      y: w.y,
      label: w.name,
      kind: seen.includes(w.id as WaystationId) ? 'station' : 'station-unknown',
    })
  }
  // 守关精英：六只贴着谷壁，是「往边上走」的理由，也是最该标在图上的目标。
  // 坐标取自 MOB_SPAWNS 的 elite 刷新点，和悬赏取刷新点同一处出处，不另开表
  out.push(...ELITE_MARKS as MapMark[])
  // NPC 画在驿站**之后**：中心村驿的菱形和这三个三角离得只有十几像素，
  // 后画的压在上面 —— 而「木牌在哪」是新玩家要找的，驿站碑他已经站在跟前了
  out.push(...NPC_MARKS as MapMark[])
  // 自己画在**最后**：地图上点会挤在一起，被一座驿站盖住自己的位置
  // 是这块 UI 唯一不能出的错（和小地图同一条规矩）
  out.push({ x: selfX, y: selfY, label: '', kind: 'self' })
  return out
}

/** 采集点按产什么上色。与掉落图标那边的色号保持一致 */
export const NODE_COLOR: Partial<Record<ItemId, number>> = {
  zhusun: 0xc8d47a,
  lugen: 0xd9e0c8,
  canyu: 0x8fa89a,
  chitiekuang: 0xa55b40,
}

/** 图例项。`alpha` 给压暗的那一档（没去过的驿站）用 */
export interface LegendItem {
  color: number
  text: string
  alpha?: number
}

/**
 * 图例。一行四项，与 NODE_COLOR 一一对应 —— 只画点不写字的那些靠它认。
 * 这两张表都是静态的，模块加载时算一次，不再每帧 Object.keys + map。
 * 返回时逐项浅拷，维持原来「每次调用都是全新对象」的契约。
 */
const LEGEND_ITEMS: readonly LegendItem[] = Object.freeze(
  (Object.keys(NODE_COLOR) as ItemId[])
    .map((id) => Object.freeze({ color: NODE_COLOR[id]!, text: ITEMS[id].name })),
)

export function legendItems(): LegendItem[] {
  return LEGEND_ITEMS.map((it) => ({ ...it }))
}

/**
 * 标记图例：金菱形是踏勘过的驿站、压暗的是没去过的、暗红是守关精英、黄点是自己。
 *
 * 从前图例只讲四种材料色，图上另外几种小符号玩家得自己猜 —— 尤其「金色 vs
 * 压暗的金色」是「去过 vs 没去过」这条整张图最重要的信息，不说清楚等于没画。
 * 色号与 drawMarks 用同一批，不另起一套。
 */
export function markerLegend(): LegendItem[] {
  return [
    { color: 0xe0a53c, text: '驿站' },
    { color: 0xe0a53c, text: '未踏', alpha: 0.45 },
    { color: 0xd94f4f, text: '精英' },
    { color: 0xffe97a, text: '我' },
  ]
}

/**
 * 图例里的四带色块。采集物有各自的颜色（见 legendItems），但**地面底色**
 * 本身之前没有说法：玩家看见四种颜色从内到外铺开，却不知道那是四带、
 * 更不知道越往外怪越强。色号直接取 Backdrop 的 ZONE_FILL，
 * 名字取 zoneTitle —— 图例和脚下那片地、那句播报说的是同一件事。
 */
const ZONE_ORDER: readonly Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']
const ZONE_LEGEND_ITEMS: readonly LegendItem[] = Object.freeze(
  ZONE_ORDER.map((t) => Object.freeze({
    color: ZONE_FILL[t],
    text: zoneTitle(t).name.split(' · ')[1] ?? zoneTitle(t).name,
  })),
)

export function zoneLegendItems(): LegendItem[] {
  // 四带名与配色都是静态的：加载时算一次，每帧只逐项浅拷。
  return ZONE_LEGEND_ITEMS.map((it) => ({ ...it }))
}

/**
 * 目标位置 → 图上那个圈。
 *
 * 半径跟着地图比例缩，但**有下限**：一处采集点的 70 px 在 562 的图上只剩
 * 8 px，再小就读不出是个圈、只是个点，而「一片地方」正是这个圈要表达的东西
 * （尤其对怪 —— 它在巡逻圆上转，不在圆心站着）。
 */
export function spotCircle(s: TargetSpot, l: MapLayout): { x: number; y: number; r: number } {
  const p = toMap(s.x, s.y, l)
  // 非有限半径当 0，走下限 7：NaN 让圈画不出大小，Infinity 会让圈无限大
  const radius = Number.isFinite(s.radius) ? s.radius : 0
  // 坏布局尺寸同样会算出 NaN 半径，夹成 0 走下限，圈至少还在
  const size = Number.isFinite(l.size) ? l.size : 0
  return { x: p.x, y: p.y, r: Math.max(7, (radius / MAP_W) * size) }
}

/** 已踏勘 / 未踏勘的驿站各几座。标题那一行要报「9 座里去过几座」 */
export function visitedCount(visited: readonly string[]): { got: number; all: number } {
  const seen = Array.isArray(visited) ? visited : []
  return {
    got: WAYSTATIONS.filter((w) => seen.includes(w.id)).length,
    all: WAYSTATIONS.length,
  }
}

/**
 * 打开地图时读到的「此刻外面是什么天」。
 *
 * 昼夜、天气、地带都是纯函数从 tick / 坐标现算的，从前只在跨带或换天那一刻
 * 闪一条 notice；可地图是**决定下一步去哪**的那一屏，那时候正好需要知道
 * 现在什么时辰、什么天、脚下哪一带。把三者拼成一行搭在标题上，不进协议
 * ——快照里本来就有 tick，两端从同一个 tick 算出同一句话。
 */
export function worldStatusLine(tick: number, terrain: Terrain): string {
  const phase = dayPhase(dayTimeOf(tick))
  const weather = weatherName(weatherAt(tick).id)
  return `此刻 ${phase} · ${weather} · ${zoneTitle(terrain).name}`
}

/** 四带在图上的字标。字写在哪里，由 ringRadiusAt 现算，不手摆坐标 */
export interface BandMark {
  x: number
  y: number
  band: Terrain
  label: string
  /** 这一带产什么材料、出什么普通怪，挂在带名下面那一行 */
  hint: string
}

/**
 * 一带一句「产什么 · 出什么怪」，从数据表现算。
 *
 * 采集点坐标和刷怪点坐标都已按 ringAt 分好带，名字从 ITEMS / MOBS 取 ——
 * 不另抄一份文案，免得改了物品名或怪名之后图上还说着旧名字。守关精英不算
 * 常驻怪：它在四带都有，拿它当「这一带的怪」会把四条提示写成同一句。
 */
// 采集点/刷怪点坐标与名字都是静态的：加载时算一次四带提示，
// 不再每帧为每带做两次全表 find（bandMarks 每帧调四次）。
const BAND_HINTS: Record<Terrain, string> = (() => {
  const out = {} as Record<Terrain, string>
  for (const t of ['bamboo', 'creek', 'ruins', 'scree'] as Terrain[]) {
    const item = GATHER_NODES.find((n) => ringAt(n.x, n.y) === t)?.item
    const mob = MOB_SPAWNS.find((s) => ringAt(s.x, s.y) === t && !s.elite)?.type
    out[t] = item && mob ? `${ITEMS[item].name} · ${MOBS[mob].name}` : ''
  }
  return out
})()

export function bandHint(terrain: Terrain): string {
  return BAND_HINTS[terrain] ?? ''
}

/**
 * 四带各一个锚点，分散在北 / 东 / 南 / 西四个方位。
 *
 * 从前图上只有四条轮廓线和四个颜色的小方点，带名只在跨过去那一瞬闪 2.4 秒；
 * 玩家决定往哪走时读不出来。半径按 ringRadiusAt 现算 —— 边界是不规则瓣状，
 * 手写的坐标一旦改地图参数就可能落到邻带，而测试用 ringAt 钉死这件事。
 */
// 锚点只由常量现算，与玩家位置无关。小地图带名行每帧要读两次，首次算好后冻结复用。
let BAND_MARKS: readonly BandMark[] | null = null

export function bandMarks(): readonly BandMark[] {
  if (BAND_MARKS) return BAND_MARKS
  const defs: { band: Terrain; label: string; angle: number; radius: (a: number) => number }[] = [
    { band: 'bamboo', label: '竹林', angle: -Math.PI / 2,
      radius: (a) => ringRadiusAt(RING_INNER, a) * 0.5 },
    { band: 'creek', label: '溪谷', angle: 0,
      radius: (a) => (ringRadiusAt(RING_INNER, a) + ringRadiusAt(RING_MID, a)) / 2 },
    { band: 'ruins', label: '古迹', angle: Math.PI / 2,
      radius: (a) => (ringRadiusAt(RING_MID, a) + ringRadiusAt(RING_OUTER, a)) / 2 },
    { band: 'scree', label: '乱石岗', angle: Math.PI,
      radius: (a) => ringRadiusAt(RING_OUTER, a) + 300 },
  ]
  BAND_MARKS = Object.freeze(defs.map((d) => {
    const r = d.radius(d.angle)
    return Object.freeze({
      x: Math.round(CENTER_X + Math.cos(d.angle) * r),
      y: Math.round(CENTER_Y + Math.sin(d.angle) * r),
      band: d.band,
      label: d.label,
      hint: bandHint(d.band),
    })
  }))
  return BAND_MARKS
}
