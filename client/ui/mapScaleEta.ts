/**
 * 长路线的耗时读数：超过一分钟时写成「约 5 分 30 秒」，不再只报「约 330 秒」。
 * 纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：navHints 的 etaText 只写秒数，全图横穿要四十多秒，跨区寻路轻松过百秒，
 * 玩家读「约 330 秒」要心算。分秒读法与 etaText 口径（向上取整）保持一致。
 *
 * ⚠ 文案「分钟 / 分 / 秒」的分段是 demo 自创。
 */
import { SEGMENT_STEP, segmentCount } from './mapScaleSegments'

/** 距离 dist 按速度 speed 走完要多久，超一分钟写分秒；坏输入返回空串 */
export function etaLongText(dist: number, speed: number): string {
  if (!Number.isFinite(dist) || dist < 0) return ''
  if (!Number.isFinite(speed) || speed <= 0) return ''
  const secs = dist / speed
  if (!Number.isFinite(secs)) return ''
  const total = Math.ceil(secs)
  if (total < 60) return `约 ${total} 秒`
  const m = Math.floor(total / 60)
  const s = total % 60
  return s === 0 ? `约 ${m} 分钟` : `约 ${m} 分 ${s} 秒`
}

/** 整条路线一句话：「约 16 分 40 秒 · 共 4 段」；空路线或坏输入为空串 */
export function etaRouteText(total: number, speed: number, segLen: number = SEGMENT_STEP): string {
  const count = segmentCount(total, segLen)
  const eta = etaLongText(total, speed)
  if (count === 0 || !eta) return ''
  return `${eta} · 共 ${count} 段`
}
