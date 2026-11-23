import {
  bountyDone, bountyOf, bountyTargetName, type BountyState,
} from '../../shared/bounty'
import { BOARD, MERCHANT, SMITH } from '../../shared/npc'
import {
  bearingFromVillage, type TargetSpot, type TargetSpots,
} from '../../shared/domain/targetSpots'
import { nearestUnvisitedWaystation } from '../../shared/waystation'

/**
 * 「目标位置」与悬赏追踪条的**文案**。规则在 shared/domain/targetSpots.ts
 * （该去哪儿），这里只管那句话怎么写。
 *
 * 分开的理由和 hudLayout / Hud 那一对一样：坐标与文案都能直接单测，而
 * 「圈出来的是刷新点还是实时位置」这句话读起来对不对，正是这一轮最容易写错
 * 的一条 —— 写成「竹叶青在这儿」的话玩家跑过去发现空地，会当成 bug。
 */

/** 追踪条上那一行。全部从 `SelfNet.bounty` 现算，不存第二份任务进度 */
export interface TrackView {
  /** 悬赏名，例如「清竹林」 */
  title: string
  /** 「竹叶青 3 / 5」——要什么、到第几个了 */
  progress: string
  /**
   * 那颗按钮上的字。没够数是「查看位置」，**够数了变成「回木牌交差」** ——
   * 够数之后再说「查看位置」是误导：他要的不是位置，是知道该回去了。
   * 按钮的动作两种情况下是同一个（开地图并圈出目标），
   * 而够数时圈出来的正是木牌，所以文案换了、动作不用换。
   */
  action: string
  done: boolean
}

export function trackOf(b: BountyState | null): TrackView | null {
  // b 是 SelfNet.bounty，坏快照/派生过程可能给出 undefined 或非对象形状；
  // 一句 b.id 就会抛，连带追踪条所在的整块 UI 崩掉。退化成「没接」
  if (b === null || typeof b !== 'object') return null
  const def = bountyOf(b.id)
  // 悬赏表里没有这一张（撤掉之后老存档里还留着 id）—— 追踪条整条不显示，
  // 比显示一条读不懂的空进度好
  if (def === null) return null
  const done = bountyDone(b)
  // killed 是存档快照里的数，可能是小数 / 负数 / NaN，而 bountyDone 只认整数。
  // 不净化就会画出「竹叶青 2.5 / 5」「NaN / 5」这种永远交不了的进度
  const killed = Number.isFinite(b.killed) && b.killed > 0 ? Math.floor(b.killed) : 0
  return {
    title: def.title,
    progress: `${bountyTargetName(def)} ${killed} / ${def.need}`,
    action: done ? '回木牌交差' : '查看位置',
    done,
  }
}

/**
 * 地图底下常驻那一行：中心村的三位在哪。
 *
 * 木牌 / 货郎 / 铁匠在图上只有三个小三角，而中心村那一簇在图上只占十几个像素，
 * 三个名字写上去必然叠在一起（小窗口下更是）。所以名字写在这一行里，
 * 方位直接用 shared/npc.ts 给各自选址时写下的那三个方向。
 */
export function villageFoot(): string {
  return `中心村　${BOARD.name}在正西　${MERCHANT.title}在正北　${SMITH.title}在正南`
}

/**
 * 目标那两行：圈出来的是什么（what），以及该往哪走（where）。
 *
 * **分成两行而不是一句**：地图下方只放得下两行（窗口矮到 240 时地图底下只剩
 * 三十几像素），而一句连写的话在 390 宽的竖屏上右边会被裁掉 —— 拍图验过，
 * 裁掉的正好是方位那一截。追踪着悬赏时这两行全给目标：玩家开地图就是为了
 * 找它；没在追踪时第一行让给中心村那三个三角（见 villageFoot）。
 *
 * **必须点明「刷新点」而不是位置。** 怪的坐标取自 MOB_SPAWNS（固定刷新点），
 * 不是快照里那几只的实时位置 —— 快照按视野裁过，视野外的怪客户端根本没有。
 * 不写这一句的话，玩家会把图上的圈读成「怪现在就在那儿」。
 *
 * 方位挑**离玩家最近的那一处**，但按**中心村**报：玩家自己在哪一直在变，
 * 中心村不会动，而「中心村在图正中」是他打开地图第一眼就知道的事。
 */
export function spotsFoot(
  s: TargetSpots, selfX: number, selfY: number,
): { what: string; where: string } {
  const what = s.kind === 'board'
    ? `够数了 —— 回中心村的${s.targetName}交差`
    : s.kind === 'spawn'
      ? `圈出的是${s.targetName}刷新点与活动区域 —— 不是它现在的位置`
      : `圈出的是${s.targetName}的采集点`
  const near = nearestSpot(s.spots, selfX, selfY)
  if (near === null) return { what, where: '' }
  const b = bearingFromVillage(near.x, near.y)
  return {
    what,
    where: s.kind === 'board'
      ? `${s.targetName}在中心村${b.dir} ${b.dist}`
      : `离你最近的那一处在中心村${b.dir} ${b.dist}`,
  }
}

/**
 * 全屏地图没在追悬赏时，第二行给一句「下一座该去踏勘的驿站」。
 *
 * 驿站页按离中心村排，那是静态顺序；玩家人在古迹时最近的一座未去驿站未必在
 * 页首。这里按玩家当前位置算，直接指一句方位，把「走遍巴郡」那条成就变成
 * 一个看得见的下一步。全踏勘过 / 非有限坐标返回空串，不占那一行。
 */
export function nextWaystationFoot(
  x: number, y: number, visited: readonly string[],
): string {
  const w = nearestUnvisitedWaystation(x, y, visited)
  if (w === null) return ''
  const b = bearingFromVillage(w.x, w.y)
  return `还没踏勘的驿站里最近的是${w.name}（中心村${b.dir} ${b.dist}）`
}

/** 离玩家最近的那一处。spots 为空时返回 null —— 怪种被删空时不该崩 */
export function nearestSpot(
  spots: readonly TargetSpot[], x: number, y: number,
): TargetSpot | null {
  // 非有限坐标 / 观察者时，所有距离都是 NaN；旧写法 `d >= bestD` 为 false，
  // 会把第一个候选当成「最近」挑出来。非法输入下没有最近可言，统一返回 null。
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  // spots 来自派生结果，坏数据可能给不出数组；for..of 会直接抛，
  // 退化成空 = 没有最近目标，文案那一行留空即可
  if (!Array.isArray(spots)) return null
  let best: TargetSpot | null = null
  let bestD = Infinity
  for (const s of spots) {
    if (!s || !Number.isFinite(s.x) || !Number.isFinite(s.y)) continue
    const dx = s.x - x
    const dy = s.y - y
    // 欧氏距离不小于任一轴绝对差：一轴已拉开到 bestD 之外就不可能更近，
    // 省下这次开方。坐标已守成有限，非有限分支不会在这里被绕过。
    if (Math.abs(dx) >= bestD || Math.abs(dy) >= bestD) continue
    const d = Math.hypot(dx, dy)
    if (!Number.isFinite(d) || d >= bestD) continue
    bestD = d
    best = s
  }
  return best
}
