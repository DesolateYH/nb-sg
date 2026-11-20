/**
 * 长按连发的节奏：**纯函数**，只算「第 index 次触发该在什么时刻」。
 *
 * 为什么要：触屏按住攻击键要连发，可每次触发的时机由计时器管，逻辑容易散在
 * 回调里。把节奏抽成纯数据（第 n 次 = n × interval），调用方拿它排下一次
 * 定时器；到上限返回 null 表示停手。
 *
 * ⚠ demo 自创：连发间隔不是官方机制。
 */
export function touchHoldCadence(
  index: number, intervalMs: number, max = Infinity,
): number | null {
  // max=Infinity 表示不限次（默认），合法的「无上限」要放行；NaN / 负数才拒绝
  if (!Number.isFinite(index) || !Number.isFinite(intervalMs)
    || Number.isNaN(max) || max < 0 || index < 0 || intervalMs <= 0) return null
  const i = Math.floor(index)
  if (i >= max) return null
  const at = i * intervalMs
  return Number.isFinite(at) ? at : null
}
