/**
 * 攻击 / 技能的输入缓冲判定。**纯数据函数**，不碰计时器与 DOM。
 *
 * 为什么要缓冲：动作游戏里在 CD 还没走完时按下的攻击不该被吞掉 —— 玩家
 * 看到的是「按了没反应」，于是连按，出手反而更晚。把 CD 末段一小段窗口里的
 * 输入记下来，等 CD 一到就放出去，手感上就是「连招接得上」。
 *
 * 窗口长度与最大年龄都是 **demo 自创的手感参数**（官方不公布输入缓冲规则）。
 * 这一层只回答「要不要缓冲、还要等多久、这条队列里的输入过没过期」，
 * 真正的排队与出招仍由输入层与权威模拟负责，不改变既有行为。
 */

export interface BufferDecision {
  /** 这条输入要不要存进缓冲队列 */
  buffered: boolean
  /** 若要缓冲，距出招还有多少秒；不缓冲时为 0 */
  releaseIn: number
}

const NONE: BufferDecision = { buffered: false, releaseIn: 0 }

/**
 * CD 剩余时间落在缓冲窗口内时接住这条输入。
 *
 * 剩余时间 <= 0 说明已经能放，不必缓冲；窗口 <= 0 表示关闭缓冲。
 * 非有限输入一律不缓冲 —— 否则 NaN 释放时间会流进定时器，
 * 让输入永远等不到出招。
 */
export function bufferDecision(remaining: number, windowS: number): BufferDecision {
  if (!Number.isFinite(remaining) || !Number.isFinite(windowS) || windowS <= 0) {
    return { ...NONE }
  }
  if (remaining <= 0) return { ...NONE }
  if (remaining <= windowS) return { buffered: true, releaseIn: remaining }
  return { ...NONE }
}

/**
 * 缓冲队列里的输入是否过期。超过最大年龄（含等于边界之前都不算过期）
 * 或时间戳坏读时丢弃 —— 一条几秒前按下的键不该在玩家忘了之后突然放出来。
 * 负年龄按刚发生处理（时钟回拨一帧）。
 */
export function bufferExpired(ageMs: number, maxAgeMs: number): boolean {
  if (!Number.isFinite(ageMs) || !Number.isFinite(maxAgeMs) || maxAgeMs < 0) return true
  const age = Math.max(0, ageMs)
  return age > maxAgeMs
}
