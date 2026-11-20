/**
 * 输入响应时机的两个纯判定：**输入是否过期**与**挥击相位该提前多少**。
 * 不碰计时器、网络层与权威模拟。
 *
 * 为什么要分开：一条几秒前按下的键晚到时不该再被当成「刚刚按下」（那会让
 * 角色在玩家松手后突然动一下）；反过来，本地预表演示挥击时若不补偿网络
 * 往返，画面总比服务器慢半拍，读起来就是「按了有延迟」。
 *
 * 最大年龄与提前量的具体数值由调用方给（demo 自创的手感参数），
 * 这一层只做判定与钳位，不改变出招本身。
 */

export interface InputFreshness {
  /** 输入年龄（毫秒），时钟回拨按 0 算 */
  ageMs: number
  fresh: boolean
}

/**
 * 输入是否还在可接受的最大年龄内。坏时钟 / 坏上限退化为过期；
 * issued 比 now 还新（校时回拨一帧）按刚发生处理。
 */
export function inputFreshness(
  nowMs: number, issuedMs: number, maxAgeMs: number,
): InputFreshness {
  if (!Number.isFinite(nowMs) || !Number.isFinite(issuedMs)
    || !Number.isFinite(maxAgeMs) || maxAgeMs < 0) {
    return { ageMs: 0, fresh: false }
  }
  const ageMs = Math.max(0, nowMs - issuedMs)
  return { ageMs, fresh: ageMs <= maxAgeMs }
}

/**
 * 带网络提前量的挥击进度 0..1。leadMs 是把相位往前推的毫秒数：
 * 有效剩余 = 剩余 − 提前量，再按总时长归一。
 * 提前量不会把进度推出 0..1，负提前量按 0 处理（不倒退）。
 */
export function predictivePhase(
  remaining: number, total: number, leadMs: number,
): number {
  if (!Number.isFinite(remaining) || !Number.isFinite(total)
    || !Number.isFinite(leadMs) || total <= 0) return 0
  const lead = Math.max(0, leadMs) / 1000
  const effective = Math.max(0, Math.min(total, remaining - lead))
  return Math.max(0, Math.min(1, 1 - effective / total))
}
