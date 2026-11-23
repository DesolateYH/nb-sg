/**
 * 连击的重音节拍。**纯数据函数**，不碰 Phaser / 音效 / 时钟。
 *
 * 为什么要重音：`Effects.ts` 里连击数字叠成一条竖线，每一下的字号、
 * 音高、颜色都一样，读起来像一串等权的重复。动作游戏的连段靠**周期重音**
 * 建立节奏 —— 每三下里最后一下更大更亮，玩家数得出来，手感才有拍子。
 *
 * 三拍循环、缩放/音高/色号全是 **demo 自创的手感参数**（官方不公布连击表现）。
 * 这一层只产出「第几拍、放大多少、什么色号」，怎么画由特效层决定，
 * 不改伤害、CD 与任何权威数值。
 */

/** 几下为一个循环 */
export const COMBO_BEAT = 3

const SCALES = [1, 1.06, 1.14]
const PITCHES = [1, 1.05, 1.12]
const TINTS = [0xffffff, 0xfff0c0, 0xffd479]
const LABELS = ['', '', '重击']

export interface ComboAccent {
  /** 当前拍 0..COMBO_BEAT-1 */
  beat: number
  scale: number
  pitch: number
  tint: number
  label: string
}

/** 连击数落到第几拍。坏输入 / 小于 1 一律第一拍 */
function beatOf(count: number): number {
  if (!Number.isFinite(count) || count < 1) return 0
  return (Math.floor(count) - 1) % COMBO_BEAT
}

export function comboAccent(count: number): ComboAccent {
  const beat = beatOf(count)
  return { beat, scale: SCALES[beat], pitch: PITCHES[beat], tint: TINTS[beat], label: LABELS[beat] }
}

/** 当前拍在循环里的相位 0..1，给脉动动画用 */
export function comboCadence(count: number): { beat: number; phase: number } {
  const beat = beatOf(count)
  return { beat, phase: beat / COMBO_BEAT }
}
