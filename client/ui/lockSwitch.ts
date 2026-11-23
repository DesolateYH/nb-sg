/**
 * 目标锁定切换的**迟滞判定**。**纯数据函数**，不碰输入层与权威模拟。
 *
 * 为什么要迟滞：混战里两只怪离得差不多时，玩家点一下 A、再点一下 B，
 * 没迟滞的话锁定会在两者之间来回跳，朝向也跟着甩，画面读起来就是「卡住乱转」。
 * 迟滞的含义是：新目标必须**明显更近**（近过一段余量）才允许切。
 *
 * 余量与冷却都是 **demo 自创的手感参数**（官方没有切换锁定这套机制）。
 * 这一层只回答「要不要切」，不写 p.targetId —— 权威锁定仍由 sim 决定，
 * 不改既有行为。
 */

/**
 * 候选目标是否值得替换当前锁定。
 * 没有候选 / 就是当前目标 / 坏距离读数都不切；当前没锁定时锁上候选。
 */
export function shouldSwitchLock(
  current: string | null,
  candidate: string | null,
  currentDist: number,
  candidateDist: number,
  margin: number,
): boolean {
  if (candidate === null || typeof candidate !== 'string') return false
  if (candidate === current) return false
  if (!Number.isFinite(candidateDist) || candidateDist < 0) return false
  if (!Number.isFinite(margin)) return false
  const m = Math.max(0, margin)
  if (current === null) return true
  if (!Number.isFinite(currentDist) || currentDist < 0) return false
  return candidateDist + m < currentDist
}

/**
 * 距上次切换是否过了冷却。从没切过（lastMs 为 null）直接放行；
 * 坏时钟、坏冷却、时钟回拨一律不放行 —— 放行了会在一帧里连切好几次。
 */
export function lockSwitchAllowed(
  nowMs: number, lastSwitchMs: number | null, minIntervalMs: number,
): boolean {
  if (!Number.isFinite(nowMs) || !Number.isFinite(minIntervalMs) || minIntervalMs < 0) {
    return false
  }
  if (lastSwitchMs === null) return true
  if (!Number.isFinite(lastSwitchMs)) return false
  const dt = nowMs - lastSwitchMs
  if (!Number.isFinite(dt) || dt < 0) return false
  return dt >= minIntervalMs
}
