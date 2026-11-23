/**
 * CD 循环末段的就绪脉冲读数。**纯数据函数**，不碰渲染对象与时钟。
 *
 * 为什么要渐亮：技能栏上的黑遮罩退到 0 的那一帧才「可用」，但玩家的眼睛
 * 在遮罩退到最后 1 秒之前早就盯着那一格了。给一个随 CD 末段渐亮的边光
 * 和一句文案，让「马上就好」这件事提前被读到，出手衔接才不靠掐秒。
 *
 * 节拍窗口与文案都是 **demo 自创的手感参数**（官方不公布 CD 视觉规则）。
 * 这一层只产出亮度与文案，「怎么画」仍交给 skillBar / Hud。
 */

/** 进入就绪节拍的剩余秒数（demo 自创） */
export const READY_BEAT_S = 1.2

export interface CooldownBeat {
  /** 是否处于就绪节拍窗口 */
  nearReady: boolean
  /** 0..1 的边光亮度，越接近就绪越亮；就绪为 1 */
  glow: number
  /** 状态提示文案，不亮时为空串 */
  hint: string
}

const NONE: CooldownBeat = { nearReady: false, glow: 0, hint: '' }

/**
 * 按 CD 剩余 / 总时长算就绪脉冲。总 CD 短于节拍窗口时按总 CD 归一化，
 * 免得 0.8 秒 CD 的招一放出来就永远亮着。坏输入退化为不亮不提示。
 */
export function cooldownBeat(remaining: number, total: number): CooldownBeat {
  if (!Number.isFinite(remaining) || !Number.isFinite(total) || total <= 0) {
    return { ...NONE }
  }
  const r = Math.max(0, Math.min(total, remaining))
  if (r <= 0) return { nearReady: false, glow: 1, hint: '就绪' }
  const window = Math.min(READY_BEAT_S, total)
  if (r > window) return { ...NONE }
  return { nearReady: true, glow: Math.max(0, Math.min(1, 1 - r / window)), hint: '即将就绪' }
}
