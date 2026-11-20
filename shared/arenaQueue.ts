/**
 * 竞技场匹配队列 —— 等待时间放宽容差、准备检查、池内配对。
 *
 * 纯数据：队列状态由调用方持有，这里只做派生/配对，不碰网络/房间/持久化。
 * 真正的匹配房间要新协议，见 DEFERRED.md。⚠ 所有容差数值 **demo 自创**。
 */

/** 刚进队列时的积分容差。demo 自创 */
export const QUEUE_TOLERANCE_START = 100

/** 每多等 1 秒放宽的容差。demo 自创 */
export const QUEUE_TOLERANCE_PER_S = 20

/** 容差上限。demo 自创 */
export const QUEUE_TOLERANCE_CAP = 600

/** 等待秒数 → 当前积分容差；非有限（除 +∞）按 0 秒，负按 0 秒 */
export function waitTolerance(waitSeconds: number): number {
  if (Number.isNaN(waitSeconds)) return QUEUE_TOLERANCE_START
  if (waitSeconds === Infinity) return QUEUE_TOLERANCE_CAP
  const s = Number.isFinite(waitSeconds) && waitSeconds > 0 ? Math.floor(waitSeconds) : 0
  return Math.min(QUEUE_TOLERANCE_CAP, QUEUE_TOLERANCE_START + QUEUE_TOLERANCE_PER_S * s)
}

/** 池子非空且人人都 ready 才算可以开局 */
export function allReady(
  players: readonly { id: string; ready: boolean }[] | null | undefined,
): boolean {
  if (!Array.isArray(players) || players.length === 0) return false
  return players.every((x) => x != null && x.ready === true)
}

export interface QueuePlayer {
  id: string
  rating: number
}

export interface PairResult {
  /** 每对按低分在前 */
  pairs: [string, string][]
  /** 没配上或条目非法的人 */
  leftovers: string[]
}

/**
 * 按积分升序贪心配对：相邻两人差距在容差内就成一对，否则前者落单。
 * 非法条目（非对象/非字符串 id/非有限 rating）不参与配对，落到 leftovers。
 * 容差非法时无人成队。
 */
export function pairPool(
  players: readonly QueuePlayer[] | null | undefined,
  tolerance: number,
): PairResult {
  if (!Array.isArray(players)) return { pairs: [], leftovers: [] }
  const valid: QueuePlayer[] = []
  const invalid: string[] = []
  for (const x of players) {
    if (!x || typeof x !== 'object' || typeof x.id !== 'string' || !Number.isFinite(x.rating)) {
      invalid.push(x && typeof x.id === 'string' ? x.id : '')
      continue
    }
    valid.push(x)
  }
  if (!Number.isFinite(tolerance) || tolerance < 0) {
    return { pairs: [], leftovers: [...valid.map((x) => x.id), ...invalid] }
  }
  valid.sort((a, b) => a.rating - b.rating || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  const pairs: [string, string][] = []
  const leftovers: string[] = []
  for (let i = 0; i < valid.length; ) {
    if (i + 1 < valid.length && Math.abs(valid[i + 1].rating - valid[i].rating) <= tolerance) {
      pairs.push([valid[i].id, valid[i + 1].id])
      i += 2
    } else {
      leftovers.push(valid[i].id)
      i += 1
    }
  }
  leftovers.push(...invalid)
  return { pairs, leftovers }
}
