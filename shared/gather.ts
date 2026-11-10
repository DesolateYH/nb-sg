import { CENTER_X, CENTER_Y } from './constants'
import type { ItemId } from './types'

/**
 * 采集点 —— 地上长着 / 埋着的东西，走近按 E 就能收。
 *
 * 加它的理由：图放大到 4800、四带铺开之后，「出门」这件事的**唯一**内容仍然
 * 是打怪。采集给同一段路第二条用途 —— 路过的时候顺手收一把，不用打架、
 * 也不用等 CD。四带各产一样，所以它也是「往外走」的另一条理由：
 * 越外的东西越值钱。
 *
 * 三条规矩，刻意做得能一句话说完：
 *   1. 走到跟前（GATHER_RANGE 以内）按 E 就收，**不读条**
 *   2. 收完这一处进冷却，GATHER_RESPAWN_S 秒后自己长回来
 *   3. 收益比同带掉落的材料低一档 —— 采集没有风险，收益就该低一档，
 *      不然打怪的理由会被它顶掉（价目见 shared/npc.ts 的 BUYBACK）
 *
 * 坐标是 scripts/genmap.mjs 搜出来的，验四条：格子可通行、从中心村可达、
 * ringAt 与它产的东西对得上、不落在刷怪点的巡逻圆里也不贴着驿站碑。
 */

export interface GatherNode {
  id: string
  /** 收下来是什么。四带各一样 */
  item: ItemId
  x: number
  y: number
}

/**
 * 站多近能收。取 70，比 NPC_RANGE(90) 略近 —— 一丛笋比一个摊子小，
 * 站得太远就能收会让人搞不清自己在收哪一处（相邻两处至少隔 260）。
 */
export const GATHER_RANGE = 70

/**
 * 收完多久长回来（秒）。
 *
 * 45 秒的位置：比怪的重生 10 秒长得多 —— 采集不该变成「站着刷」；
 * 又短到一趟打怪回来路过时它已经长好了。四十四处点摊开在四带上，
 * 真要连着收得一直走，那正是想要的：采集是**路上**的事，不是**站着**的事。
 */
export const GATHER_RESPAWN_S = 45

/** 一次收几个。给个范围，一把笋不该总是恰好一根 */
export const GATHER_MIN = 1
export const GATHER_MAX = 3

/** 四十四处，四带各十一处。**整份是 scripts/genmap.mjs 跑出来的** */
export const GATHER_NODES: GatherNode[] = [
  { id: 'zhusun1', item: 'zhusun', x: 2623, y: 2068 },  // bamboo
  { id: 'zhusun2', item: 'zhusun', x: 2246, y: 3101 },  // bamboo
  { id: 'zhusun3', item: 'zhusun', x: 2134, y: 1933 },  // bamboo
  { id: 'zhusun4', item: 'zhusun', x: 2262, y: 1558 },  // bamboo
  { id: 'zhusun5', item: 'zhusun', x: 2608, y: 2663 },  // bamboo
  { id: 'zhusun6', item: 'zhusun', x: 1899, y: 2136 },  // bamboo
  { id: 'zhusun7', item: 'zhusun', x: 2106, y: 2592 },  // bamboo
  { id: 'zhusun8', item: 'zhusun', x: 3071, y: 2303 },  // bamboo
  { id: 'zhusun9', item: 'zhusun', x: 2668, y: 2963 },  // bamboo
  { id: 'zhusun10', item: 'zhusun', x: 2716, y: 2347 },  // bamboo
  { id: 'zhusun11', item: 'zhusun', x: 2308, y: 2128 },  // bamboo
  { id: 'lugen1', item: 'lugen', x: 3141, y: 1438 },  // creek
  { id: 'lugen2', item: 'lugen', x: 1098, y: 2467 },  // creek
  { id: 'lugen3', item: 'lugen', x: 1294, y: 2744 },  // creek
  { id: 'lugen4', item: 'lugen', x: 1904, y: 1125 },  // creek
  { id: 'lugen5', item: 'lugen', x: 3170, y: 2809 },  // creek
  { id: 'lugen6', item: 'lugen', x: 3706, y: 2323 },  // creek
  { id: 'lugen7', item: 'lugen', x: 3472, y: 3350 },  // creek
  { id: 'lugen8', item: 'lugen', x: 1683, y: 2802 },  // creek
  { id: 'lugen9', item: 'lugen', x: 3618, y: 2622 },  // creek
  { id: 'lugen10', item: 'lugen', x: 3333, y: 3100 },  // creek
  { id: 'lugen11', item: 'lugen', x: 1568, y: 2522 },  // creek
  { id: 'canyu1', item: 'canyu', x: 2046, y: 483 },  // ruins
  { id: 'canyu2', item: 'canyu', x: 3471, y: 3715 },  // ruins
  { id: 'canyu3', item: 'canyu', x: 4176, y: 2969 },  // ruins
  { id: 'canyu4', item: 'canyu', x: 2580, y: 375 },  // ruins
  { id: 'canyu5', item: 'canyu', x: 2696, y: 3574 },  // ruins
  { id: 'canyu6', item: 'canyu', x: 3168, y: 907 },  // ruins
  { id: 'canyu7', item: 'canyu', x: 4011, y: 3553 },  // ruins
  { id: 'canyu8', item: 'canyu', x: 3453, y: 1168 },  // ruins
  { id: 'canyu9', item: 'canyu', x: 1583, y: 4105 },  // ruins
  { id: 'canyu10', item: 'canyu', x: 2947, y: 3988 },  // ruins
  { id: 'canyu11', item: 'canyu', x: 2817, y: 591 },  // ruins
  { id: 'chitiekuang1', item: 'chitiekuang', x: 4128, y: 188 },  // scree
  { id: 'chitiekuang2', item: 'chitiekuang', x: 323, y: 687 },  // scree
  { id: 'chitiekuang3', item: 'chitiekuang', x: 1016, y: 1103 },  // scree
  { id: 'chitiekuang4', item: 'chitiekuang', x: 236, y: 3391 },  // scree
  { id: 'chitiekuang5', item: 'chitiekuang', x: 3507, y: 848 },  // scree
  { id: 'chitiekuang6', item: 'chitiekuang', x: 709, y: 1340 },  // scree
  { id: 'chitiekuang7', item: 'chitiekuang', x: 1531, y: 145 },  // scree
  { id: 'chitiekuang8', item: 'chitiekuang', x: 208, y: 2602 },  // scree
  { id: 'chitiekuang9', item: 'chitiekuang', x: 3198, y: 4559 },  // scree
  { id: 'chitiekuang10', item: 'chitiekuang', x: 492, y: 3207 },  // scree
  { id: 'chitiekuang11', item: 'chitiekuang', x: 4470, y: 892 },  // scree
]

const BY_ID = new Map<string, GatherNode>(GATHER_NODES.map((n) => [n.id, n]))

/** id 是不受信任的输入，先收窄再查表 */
export function isGatherId(v: unknown): v is string {
  return typeof v === 'string' && BY_ID.has(v)
}

export function gatherNodeOf(id: string): GatherNode | null {
  return BY_ID.get(id) ?? null
}

/**
 * 站在哪一处采集点跟前。够不着返回 null。
 * 并列时取最近的那一处 —— 布局保证了相邻两处至少隔 260，所以实际不会并列，
 * 但「取最近」让结果与书写顺序无关。
 */
export function nearGatherNode(x: number, y: number): GatherNode | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  let best: GatherNode | null = null
  let bestD2 = Infinity
  const range2 = GATHER_RANGE * GATHER_RANGE
  for (const n of GATHER_NODES) {
    const dx = x - n.x
    const dy = y - n.y
    const d2 = dx * dx + dy * dy
    if (d2 > range2) continue
    if (d2 >= bestD2) continue
    bestD2 = d2
    best = n
  }
  return best
}

/** 排序 / 展示用：离中心村多远 */
export function nodeDistFromVillage(n: GatherNode): number {
  return Math.hypot(n.x - CENTER_X, n.y - CENTER_Y)
}
