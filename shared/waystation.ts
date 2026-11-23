/**
 * 驿站 —— 大地图上的快速移动。
 *
 * 图从 4800 放大到 9600 之后，横穿全图要 44 秒（剑侍 220 px/s），
 * 「往外走」第一次变成了一段真正的路程。路程本身是想要的（三环递增的
 * 全部意思就是「越远越强」），但**每一趟都要重走一遍**不是。
 * 回城符解决的是「回来」，驿站解决的是「出去」。
 *
 * 规则只有三条，刻意做得能一句话说完：
 *   1. 走到碑跟前（WAYSTATION_RANGE 以内）就算**踏勘过**，永久记下
 *   2. 站在任意一座驿站前，可以花五铢直达**任意一座踏勘过的**驿站
 *   3. 车费按目的地所在的地带定档，越外越贵
 *
 * 「必须先走到过」这一条是全部的设计重量所在：没有它，驿站就是一张
 * 开局就能点满的传送菜单，探索这件事直接消失。
 *
 * 坐标不是手挑的，是 scripts/genmap.mjs 搜出来的 —— 地形是生成的，
 * 手写的坐标十有八九撞刷怪点或贴着残墙。生成器验四条：格子可通行、
 * 从中心村可达、离每个刷怪点的巡逻圆还有余量、ringAt 与自称的地带一致。
 */

import { CENTER_X, CENTER_Y } from './constants'

export type WaystationId =
  | 'cun'
  | 'xigu1' | 'xigu2' | 'xigu3' | 'xigu4'
  | 'guji1' | 'guji2' | 'guji3' | 'guji4'

export interface Waystation {
  id: WaystationId
  /** 碑上刻的名字。方位按**最终坐标**算，不按标称方位 —— 名字是导航信息 */
  name: string
  x: number
  y: number
  /** 传送到这里要多少五铢。中心村免费 */
  fee: number
}

/**
 * 站多近算「到了」。取 90，和 NPC_RANGE 一样 —— 玩家没有理由记住
 * 「货郎要走到这么近、驿站要走到那么近」两个不同的距离。
 */
export const WAYSTATION_RANGE = 90

/** 出生地那一座。开局就是踏勘过的 —— 玩家本来就站在这儿 */
export const HOME_STATION: WaystationId = 'cun'

/**
 * 车费的三档。
 *
 * 一只竹叶青掉 10~20 五铢，一瓶金创药 30。所以「回一趟溪谷 = 打两三只怪」、
 * 「回一趟古迹 = 打四五只怪」—— 够便宜到愿意用，又贵到不会无脑刷。
 * 中心村免费：回家这条路上已经有回城符了，再收钱只是多一道手续。
 */
const FEE_CREEK = 30
const FEE_RUINS = 60

/**
 * 九座。**整份是 scripts/genmap.mjs 跑出来的**，改要改生成器再重跑。
 * 距中心的距离写在注释里，方便一眼看出档位对不对。
 */
export const WAYSTATIONS: Waystation[] = [
  { id: 'cun', name: '中心村驿', x: 4970, y: 4800, fee: 0 },    // bamboo，距中心 170
  { id: 'xigu1', name: '溪谷西北驿', x: 3760, y: 3760, fee: FEE_CREEK },    // creek，距中心 1471
  { id: 'xigu2', name: '溪谷东北驿', x: 6013, y: 3852, fee: FEE_CREEK },    // creek，距中心 1540
  { id: 'xigu3', name: '溪谷东南驿', x: 5446, y: 6016, fee: FEE_CREEK },    // creek，距中心 1377
  { id: 'xigu4', name: '溪谷西驿', x: 3373, y: 5376, fee: FEE_CREEK },    // creek，距中心 1539
  { id: 'guji1', name: '古迹西北驿', x: 2720, y: 3344, fee: FEE_RUINS },    // ruins，距中心 2539
  { id: 'guji2', name: '古迹东北驿', x: 7046, y: 3503, fee: FEE_RUINS },    // ruins，距中心 2594
  { id: 'guji3', name: '古迹南驿', x: 5225, y: 7212, fee: FEE_RUINS },    // ruins，距中心 2449
  { id: 'guji4', name: '古迹西驿', x: 2082, y: 5528, fee: FEE_RUINS },    // ruins，距中心 2814
]

const BY_ID = new Map<string, Waystation>(WAYSTATIONS.map((w) => [w.id, w]))

/** id 是不受信任的输入，先收窄再查表 */
export function isWaystationId(v: unknown): v is WaystationId {
  return typeof v === 'string' && BY_ID.has(v)
}

export function waystationOf(id: string): Waystation | null {
  return BY_ID.get(id) ?? null
}

/**
 * 站在哪一座驿站的跟前。够不着返回 null。
 * 并列时取最近的那一座 —— 布局保证了两座之间至少隔 600，所以实际不会并列，
 * 但「取最近」让结果与 WAYSTATIONS 的书写顺序无关。
 */
export function nearWaystation(x: number, y: number): Waystation | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  let best: Waystation | null = null
  let bestD = Infinity
  for (const w of WAYSTATIONS) {
    const dx = x - w.x
    const dy = y - w.y
    // 欧氏距离不小于任一轴绝对差：一轴已经超出交互半径或当前最优就跳过，
    // 省下开方。两个阈值分别对应原来的两个跳过条件，严格性保持一致。
    const ax = Math.abs(dx)
    const ay = Math.abs(dy)
    if (ax > WAYSTATION_RANGE || ay > WAYSTATION_RANGE || ax >= bestD || ay >= bestD) continue
    const d = Math.hypot(dx, dy)
    if (d > WAYSTATION_RANGE || d >= bestD) continue
    bestD = d
    best = w
  }
  return best
}

/** 排序用：离中心村多远。传送页按这个从近到远列，读起来就是「由内往外」 */
export function distFromVillage(w: Waystation): number {
  // 这个函数用在传送页排序上，NaN 比较会打乱整列顺序（DEFERRED lane2 的记录）。
  // 坏形状 / 非有限坐标退化成 0，让排序至少还是确定的
  if (!w || typeof w !== 'object') return 0
  if (!Number.isFinite(w.x) || !Number.isFinite(w.y)) return 0
  return Math.hypot(w.x - CENTER_X, w.y - CENTER_Y)
}

/**
 * 还没踏勘过的驿站里，离玩家最近的一座 —— 追「走遍巴郡」时用得上的下一步。
 *
 * 传送页按离中心村排，那是「由内往外」的静态顺序；玩家站在古迹为了去溪谷
 * 没去过的那一座时，页首最近的那座反而可能在地图另一头。这里按**玩家当前
 * 位置**算，补上那句「下一座往哪走」。只从 WAYSTATIONS 里挑真驿站，visited
 * 来自存档是外部输入，未知名/重复名都不算踏勘过。
 */
export function nearestUnvisitedWaystation(
  px: number, py: number, visited: readonly string[],
): Waystation | null {
  if (!Number.isFinite(px) || !Number.isFinite(py)) return null
  // visited 来自存档，是外部输入：损坏的存档可能给 null 或字符串。
  // 字符串的 includes 是子串匹配（'xigu1' 会把 'xigu10' 也算已踏勘），
  // null 更是直接抛错。统一收成「字符串 id 的集合」，其它形状按空集合处理。
  const seen = new Set(
    Array.isArray(visited) ? visited.filter((v): v is string => typeof v === 'string') : [],
  )
  let best: Waystation | null = null
  let bestD = Infinity
  for (const w of WAYSTATIONS) {
    if (seen.has(w.id)) continue
    const dx = px - w.x
    const dy = py - w.y
    // 欧氏距离不小于任一轴绝对差：一轴已经拉开到 bestD 之外就不可能更近，
    // 省下这次开方。观察点与驿站坐标都已守成有限。
    if (Math.abs(dx) >= bestD || Math.abs(dy) >= bestD) continue
    const d = Math.hypot(dx, dy)
    if (!Number.isFinite(d) || d >= bestD) continue
    bestD = d
    best = w
  }
  return best
}
