/**
 * 竞技场排队等待文案 —— 把「已等多久、现在搜多宽」读成一行字。
 *
 * 纯数据派生，不进协议/存档：容差直接复用 arenaQueue 的 waitTolerance。
 * ⚠ 文案与容差数值均为 **demo 自创**。
 */
import { QUEUE_TOLERANCE_CAP, waitTolerance } from './arenaQueue'

/**
 * 排队等待一行：「已等待 10 秒，匹配范围 ±300 分」；容差到上限后改写「已到上限」。
 * 秒数向下取整，负数按 0。非有限等待（NaN / ±Infinity）返回空串。
 */
export function queueWaitLine(waitSeconds: number): string {
  if (!Number.isFinite(waitSeconds)) return ''
  const s = Math.max(0, Math.floor(waitSeconds))
  const tol = waitTolerance(s)
  if (tol >= QUEUE_TOLERANCE_CAP) {
    return `已等待 ${s} 秒，匹配范围已到上限 ±${tol} 分`
  }
  return `已等待 ${s} 秒，匹配范围 ±${tol} 分`
}
