import { CENTER_X, CENTER_Y } from './constants'
import type { ItemId } from './types'

/**
 * 采集点 —— 地上长着 / 埋着的东西，走近按 E 就能收。
 *
 * 加它的理由：图放大到 9600、四带铺开之后，「出门」这件事的**唯一**内容仍然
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
  { id: 'zhusun1', item: 'zhusun', x: 4429, y: 5016 },  // bamboo
  { id: 'zhusun2', item: 'zhusun', x: 4046, y: 4707 },  // bamboo
  { id: 'zhusun3', item: 'zhusun', x: 4252, y: 3836 },  // bamboo
  { id: 'zhusun4', item: 'zhusun', x: 5573, y: 4641 },  // bamboo
  { id: 'zhusun5', item: 'zhusun', x: 5967, y: 5080 },  // bamboo
  { id: 'zhusun6', item: 'zhusun', x: 4800, y: 5127 },  // bamboo
  { id: 'zhusun7', item: 'zhusun', x: 5072, y: 4456 },  // bamboo
  { id: 'zhusun8', item: 'zhusun', x: 3884, y: 4227 },  // bamboo
  { id: 'zhusun9', item: 'zhusun', x: 3756, y: 4813 },  // bamboo
  { id: 'zhusun10', item: 'zhusun', x: 5229, y: 5342 },  // bamboo
  { id: 'zhusun11', item: 'zhusun', x: 4994, y: 4090 },  // bamboo
  { id: 'lugen1', item: 'lugen', x: 6771, y: 5103 },  // creek
  { id: 'lugen2', item: 'lugen', x: 7339, y: 6052 },  // creek
  { id: 'lugen3', item: 'lugen', x: 4679, y: 2644 },  // creek
  { id: 'lugen4', item: 'lugen', x: 3573, y: 6748 },  // creek
  { id: 'lugen5', item: 'lugen', x: 6581, y: 6052 },  // creek
  { id: 'lugen6', item: 'lugen', x: 3071, y: 5721 },  // creek
  { id: 'lugen7', item: 'lugen', x: 3695, y: 3921 },  // creek
  { id: 'lugen8', item: 'lugen', x: 3462, y: 4308 },  // creek
  { id: 'lugen9', item: 'lugen', x: 6908, y: 4458 },  // creek
  { id: 'lugen10', item: 'lugen', x: 2662, y: 5533 },  // creek
  { id: 'lugen11', item: 'lugen', x: 3998, y: 2241 },  // creek
  { id: 'canyu1', item: 'canyu', x: 8233, y: 4738 },  // ruins
  { id: 'canyu2', item: 'canyu', x: 8677, y: 4503 },  // ruins
  { id: 'canyu3', item: 'canyu', x: 5175, y: 736 },  // ruins
  { id: 'canyu4', item: 'canyu', x: 5502, y: 7248 },  // ruins
  { id: 'canyu5', item: 'canyu', x: 5638, y: 1707 },  // ruins
  { id: 'canyu6', item: 'canyu', x: 3199, y: 1452 },  // ruins
  { id: 'canyu7', item: 'canyu', x: 4654, y: 1743 },  // ruins
  { id: 'canyu8', item: 'canyu', x: 7549, y: 5488 },  // ruins
  { id: 'canyu9', item: 'canyu', x: 7567, y: 7377 },  // ruins
  { id: 'canyu10', item: 'canyu', x: 8124, y: 7310 },  // ruins
  { id: 'canyu11', item: 'canyu', x: 8261, y: 5278 },  // ruins
  { id: 'chitiekuang1', item: 'chitiekuang', x: 1493, y: 8925 },  // scree
  { id: 'chitiekuang2', item: 'chitiekuang', x: 3804, y: 9052 },  // scree
  { id: 'chitiekuang3', item: 'chitiekuang', x: 2021, y: 1952 },  // scree
  { id: 'chitiekuang4', item: 'chitiekuang', x: 6968, y: 8564 },  // scree
  { id: 'chitiekuang5', item: 'chitiekuang', x: 920, y: 7805 },  // scree
  { id: 'chitiekuang6', item: 'chitiekuang', x: 6030, y: 9273 },  // scree
  { id: 'chitiekuang7', item: 'chitiekuang', x: 1656, y: 9160 },  // scree
  { id: 'chitiekuang8', item: 'chitiekuang', x: 867, y: 1181 },  // scree
  { id: 'chitiekuang9', item: 'chitiekuang', x: 8162, y: 8210 },  // scree
  { id: 'chitiekuang10', item: 'chitiekuang', x: 1265, y: 9278 },  // scree
  { id: 'chitiekuang11', item: 'chitiekuang', x: 7854, y: 567 },  // scree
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
  let bestD = Infinity
  for (const n of GATHER_NODES) {
    const dx = x - n.x
    const dy = y - n.y
    // 欧氏距离不小于任一轴的绝对差：一轴已经超出 GATHER_RANGE 就没必要开方。
    // 查询点常常在采集点之间（哪一处都够不着），这一层能省掉全部 44 次开方。
    if (Math.abs(dx) > GATHER_RANGE || Math.abs(dy) > GATHER_RANGE) continue
    const d = Math.hypot(dx, dy)
    if (d > GATHER_RANGE || d >= bestD) continue
    bestD = d
    best = n
  }
  return best
}

/** 排序 / 展示用：离中心村多远 */
export function nodeDistFromVillage(n: GatherNode): number {
  // 坏快照里的采集点可能是 null 或带非有限坐标；裸算会抛错 / 产出 NaN，
  // 而这个函数用在排序与「离中心多远」的展示上，NaN 会把整列排乱
  if (!n || typeof n !== 'object') return 0
  if (!Number.isFinite(n.x) || !Number.isFinite(n.y)) return 0
  return Math.hypot(n.x - CENTER_X, n.y - CENTER_Y)
}
