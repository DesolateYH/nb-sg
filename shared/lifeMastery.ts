/**
 * 生活专精（采掘 / 工艺共用的成长曲线）。
 *
 * ⚠ 全部数值 demo 自创。官方考据文档 qq-sanguo-official-data.md §5 把
 * 「生活技能」列为未读完的缺口，没有任何可信的经验表或加成口径，这里按玩法定：
 *   1. 十级封顶，每级经验门槛递增（40/60/80/…），满级要 1080 经验；
 *   2. 每级 +2% 整数百分比加成，满级 +18% —— 不引入浮点乘法，
 *      下游把它当整数百分比用，避免小数在存档/协议里 drift；
 *   3. 经验来自「做生活职业的事」（采集/加工），不是打怪 —— 那条经验是另一条曲线。
 *
 * 纯数据 + 纯函数，不进协议 / 不进存档：经验与等级是玩家既有状态，两端各算各的。
 */

/** 升到第 N 级所需的累计经验（下标 = 等级-1）。⚠ demo 自创 */
export const MASTERY_XP: readonly number[] = [0, 40, 100, 180, 280, 400, 540, 700, 880, 1080]

export const MAX_MASTERY_LEVEL = MASTERY_XP.length

function safeXp(xp: unknown): number {
  return typeof xp === 'number' && Number.isSafeInteger(xp) && xp >= 0 ? xp : 0
}

/** 累计经验对应的等级，1..10；坏输入按 1 级 */
export function masteryLevel(xp: unknown): number {
  const v = safeXp(xp)
  let lv = 1
  for (let i = 1; i < MASTERY_XP.length; i++) {
    if (v >= MASTERY_XP[i]!) lv = i + 1
  }
  return lv
}

/** 等级对应的整数百分比加成：1 级 0%，每级 +2%，满级 18%；坏输入 0% */
export function masteryBonusPct(level: unknown): number {
  if (typeof level !== 'number' || !Number.isSafeInteger(level)
    || level < 1 || level > MAX_MASTERY_LEVEL) return 0
  return (level - 1) * 2
}

/** 到下一级还差多少经验；满级恒为 0，坏输入按 0 经验起算 */
export function xpToNext(xp: unknown): number {
  const lv = masteryLevel(xp)
  if (lv >= MAX_MASTERY_LEVEL) return 0
  return Math.max(0, MASTERY_XP[lv]! - safeXp(xp))
}

export interface MasteryProgress {
  level: number
  /** 本档内已得经验（满级为 0） */
  cur: number
  /** 本档总需经验（满级为 0） */
  need: number
  /** 0..1 的进度比例（满级为 1） */
  pct: number
}

/** 一帧就能算完的进度快照，给顾问页直接读 */
export function masteryProgress(xp: unknown): MasteryProgress {
  const lv = masteryLevel(xp)
  if (lv >= MAX_MASTERY_LEVEL) return { level: lv, cur: 0, need: 0, pct: 1 }
  const base = MASTERY_XP[lv - 1]!
  const need = MASTERY_XP[lv]! - base
  const cur = Math.max(0, Math.min(need, safeXp(xp) - base))
  return { level: lv, cur, need, pct: need > 0 ? cur / need : 0 }
}
