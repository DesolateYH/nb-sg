/**
 * 帮会公告发布冷却（纯数据，全新帮会玩法）。
 *
 * 只判定「现在能不能发」与「还要等几秒」，不存发布时刻：上次发布时刻由调用方
 * 持有（客户端内存或服务端，见 DEFERRED.md）。两端可共用；不进协议、不进存档。
 * ⚠ 冷却时长是 demo 自创——官方无帮会公告冷却考据。
 */

/** 两次公告之间的冷却：5 分钟。⚠ demo 自创 */
export const ANNOUNCEMENT_COOLDOWN_MS = 5 * 60 * 1000

export interface PublishCheck {
  ok: boolean
  /** 还要等的整秒数（向上取整），可发时为 0 */
  waitSec: number
  /** 给玩家看的原因，可发时为空串 */
  reason: string
}

/**
 * 判定能否发布公告。
 * - lastAtMs 为 null 或非有限值：视为从未发布（坏记录不该变成永久禁言）。
 * - nowMs 非有限：fail-closed，不放行。
 * - 上次时刻在未来（时钟回拨）：按整段冷却处理。
 */
export function announcementPublishCheck(lastAtMs: number | null, nowMs: number): PublishCheck {
  if (!Number.isFinite(nowMs)) {
    return { ok: false, waitSec: 0, reason: '时间异常，暂时无法发布公告' }
  }
  if (lastAtMs === null || !Number.isFinite(lastAtMs)) {
    return { ok: true, waitSec: 0, reason: '' }
  }
  const elapsed = nowMs - lastAtMs
  // 时钟回拨或差值溢出成负无穷时都按整段冷却算，避免 waitSec 变成 Infinity。
  const remainMs = elapsed < 0 ? ANNOUNCEMENT_COOLDOWN_MS : ANNOUNCEMENT_COOLDOWN_MS - elapsed
  if (remainMs <= 0) return { ok: true, waitSec: 0, reason: '' }
  const waitSec = Math.ceil(remainMs / 1000)
  return { ok: false, waitSec, reason: `公告冷却中，还需 ${waitSec} 秒` }
}
