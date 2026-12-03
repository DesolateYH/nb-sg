/**
 * 长路线的分段读数：把一条很长的寻路路线按固定步数切成若干段，给「第 2/4 段」这类读数。
 * 纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：全图 9600 见方，一趟路动辄上千步，只写「还要 1800 步」读不出走到哪了。
 * 按段数报进度，玩家能知道「快走完一半了」。
 *
 * ⚠ 每段步数 SEGMENT_STEP 与文案都是 demo 自创。
 */

/** 每段的世界步数；demo 自创 */
export const SEGMENT_STEP = 600

/** 路程按 segLen 切开后的段数（向上取整，尾巴也单算一段）；坏输入为 0 */
export function segmentCount(total: number, segLen: number = SEGMENT_STEP): number {
  if (!Number.isFinite(total) || total <= 0) return 0
  if (!Number.isFinite(segLen) || segLen <= 0) return 0
  return Math.ceil(total / segLen)
}

/**
 * 已走 travelled 步时，身处第几段（从 1 起）。走到终点仍停在最后一段，不越界。
 * 空路线或坏输入返回 0。
 */
export function segmentOf(travelled: number, total: number, segLen: number = SEGMENT_STEP): number {
  const count = segmentCount(total, segLen)
  if (count === 0 || !Number.isFinite(travelled)) return 0
  const t = Math.min(total, Math.max(0, travelled))
  return Math.min(count, Math.floor(t / segLen) + 1)
}

/** 当前段还剩多少步走到段末（末段段末截在全程终点）；空路线或坏输入为 0 */
export function segmentLeft(travelled: number, total: number, segLen: number = SEGMENT_STEP): number {
  const seg = segmentOf(travelled, total, segLen)
  if (seg === 0) return 0
  const t = Math.min(total, Math.max(0, travelled))
  const end = Math.min(total, seg * segLen)
  return Math.max(0, end - t)
}

/** 「第 2/4 段，本段还剩 250 步」；走到终点说「已到终点」；空路线或坏输入为空串 */
export function segmentText(travelled: number, total: number, segLen: number = SEGMENT_STEP): string {
  const count = segmentCount(total, segLen)
  const seg = segmentOf(travelled, total, segLen)
  if (seg === 0) return ''
  if (Math.min(total, Math.max(0, travelled)) >= total) return '已到终点'
  const left = Math.round(segmentLeft(travelled, total, segLen))
  return `第 ${seg}/${count} 段，本段还剩 ${left} 步`
}

/** 段与段之间的分隔位置，占全程的比例（0-1，不含起点与终点）；空路线或坏输入为空数组 */
export function segmentTickFractions(total: number, segLen: number = SEGMENT_STEP): number[] {
  const count = segmentCount(total, segLen)
  const out: number[] = []
  for (let k = 1; k < count; k++) out.push((k * segLen) / total)
  return out
}

/** 「已走 35%」：已走步数占全程的百分比（取整，封顶 100）；空路线或坏输入为空串 */
export function routeShareText(travelled: number, total: number): string {
  if (!Number.isFinite(travelled) || !Number.isFinite(total) || total <= 0) return ''
  const pct = Math.round((Math.min(total, Math.max(0, travelled)) / total) * 100)
  return `已走 ${pct}%`
}
