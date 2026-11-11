import { CENTER_X, CENTER_Y, PATROL_RADIUS } from '../constants'
import { GATHER_NODES, GATHER_RANGE } from '../gather'
import { MOB_SPAWNS } from '../mobs'
import { BOARD, NPC_RANGE } from '../npc'
import { bountyDone, bountyOf, bountyTargetName, type BountyState } from '../bounty'
import type { ItemId, MobType } from '../types'

/**
 * 目标位置 —— 「手上这件事该去哪儿」。
 *
 * 为什么要单独一处：悬赏页写着「打五只竹叶青」，地图上有四十四个采集点和九座
 * 驿站，两者之间没有任何东西把它们连起来 —— 玩家接下一张悬赏之后，
 * 「竹叶青在哪」只能靠自己走一圈找。这个模块就是那条连线。
 *
 * **纯规则，不碰 Phaser / DOM / WS**：它只在静态表（MOB_SPAWNS、GATHER_NODES、
 * BOARD）里挑坐标，所以能直接单测。文案与画法在 client/ui/targetSpots.ts 与
 * client/render/worldMapView.ts —— 「该去哪儿」和「那句话怎么写」是两件事，
 * 混在一起的话第 5 轮要复用这条规则就得把 UI 一起拖过去。
 *
 * **怪的位置只能来自 MOB_SPAWNS**，不能来自快照里的 MobNet：快照按视野裁过，
 * 视野外那几只客户端根本没有；拿视野内的实时坐标画到地图上，玩家会把它读成
 * 「怪现在就在那儿」，跑过去发现空无一物 —— 而刷新点是固定的，跑过去一定有。
 * 这条差别由 TargetSpot.radius 与 client 侧的文案一起说清。
 */

export interface TargetSpot {
  x: number
  y: number
  /**
   * 圈多大（世界单位）。**不是「怪有多大」，是「站到这个圈里就够得着」**：
   * 怪给巡逻半径（它就在这个圆上转），采集点给能收的距离，木牌给能交差的距离。
   * 画成一个圈而不是一个点，正是为了让玩家读出「这是一片地方」而不是「一只怪」。
   */
  radius: number
}

/** 目标是哪一类地方。文案按它分叉（刷新点 / 采集点 / 木牌） */
export type SpotKind = 'spawn' | 'node' | 'board'

export interface TargetSpots {
  kind: SpotKind
  /** 要找的东西叫什么。怪名、采集物名，或者木牌的名字 */
  targetName: string
  spots: TargetSpot[]
}

/** 这一种怪的刷新点。**整份取自 MOB_SPAWNS**，不掺任何实时位置 */
export function mobSpawnSpots(type: MobType): TargetSpot[] {
  return MOB_SPAWNS
    .filter((s) => s.type === type)
    .map((s) => ({ x: s.x, y: s.y, radius: PATROL_RADIUS }))
}

/**
 * 出这样东西的采集点。第 5 轮的「材料从哪里来」会直接调它 ——
 * 打造缺料时要指的正是这些点，和悬赏指的是同一批坐标。
 */
export function gatherSpots(item: ItemId): TargetSpot[] {
  return GATHER_NODES
    .filter((n) => n.item === item)
    .map((n) => ({ x: n.x, y: n.y, radius: GATHER_RANGE }))
}

/** 悬赏木牌。接与交都在这一处，所以它是「已完成」时唯一的目标 */
export const BOARD_SPOT: TargetSpot = { x: BOARD.x, y: BOARD.y, radius: NPC_RANGE }

/**
 * 手上这张悬赏该去哪儿。
 *
 * 三条分叉，和悬赏本身的两类一一对应：
 *   - 打怪类 → 那种怪的刷新点
 *   - 采集类 → 出那样东西的采集点
 *   - **已够数 → 木牌**（不管原来是哪一类）。够数之后再指着刷新点是错的：
 *     玩家已经不需要再打，需要的是回去交差
 *
 * 手上没悬赏、或者悬赏表里已经撤了那一张时返回 null —— 没有目标就不该在
 * 地图上圈任何东西。`b` 来自 `SelfNet.bounty`，id 是服务端给的，
 * 但仍然过一遍 bountyOf：撤掉一张悬赏之后老存档里还留着它的 id。
 */
export function bountySpots(b: BountyState | null): TargetSpots | null {
  if (b === null) return null
  const def = bountyOf(b.id)
  if (def === null) return null
  if (bountyDone(b)) {
    return { kind: 'board', targetName: BOARD.name, spots: [BOARD_SPOT] }
  }
  return def.kind === 'mob'
    ? { kind: 'spawn', targetName: bountyTargetName(def), spots: mobSpawnSpots(def.mob) }
    : { kind: 'node', targetName: bountyTargetName(def), spots: gatherSpots(def.item) }
}

/**
 * 八个方位。下标 = atan2 落在第几个 45° 扇区，**顺序不能改**。
 * 世界 y 向下是南（货郎在 CENTER_Y − 125，npc.ts 管它叫正北），
 * 所以 dy 为负是北。
 */
const DIRS = ['正东', '东南', '正南', '西南', '正西', '西北', '正北', '东北'] as const

/**
 * 从中心村看，这一处在哪个方向、有多远。
 *
 * 光有地图定位不够：玩家按 M 之后要在 4800×4800 的图上找到那几个圈，
 * 而一句「中心村西北 1470」能让他不开图就知道往哪走。
 * 距离**不带单位**，和驿站页那一列同一个量（见 Menu 的 stationRows）。
 */
export function bearingFromVillage(x: number, y: number): { dir: string; dist: number } {
  // 坏坐标没有「方向 / 距离」可言：NaN 传进 Math.atan2 得到 NaN，
  // 数组下标 NaN 读出来是 undefined，整条说明就崩成「undefined 里 NaN」。
  // 退化成中心村本身（正东 0 距离）比把 undefined 漏进 UI 安全。
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return { dir: '正东', dist: 0 }
  }
  const dx = x - CENTER_X
  const dy = y - CENTER_Y
  const dist = Math.round(Math.hypot(dx, dy))
  const i = Math.round(Math.atan2(dy, dx) / (Math.PI / 4))
  return { dir: DIRS[((i % 8) + 8) % 8], dist }
}
