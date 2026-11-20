/**
 * 音高计算。**demo 自创**：市面游戏里同一个打击音连响时都会微微改音高，
 * 否则十下全是一个频率，听感从「连打」变成「机关枪」。这里给一个确定性的
 * 音分偏移，配合 sfx.ts 里噪声起点的随机取样，把重复感拆掉。
 *
 * 纯数据、无 Web Audio —— 音高对不对能听出来但难断言，算成数字就能钉死。
 */

/** 音分抖动的上限（±80 音分 ≈ 半个全音）。demo 自创 */
export const PITCH_SPAN_CENTS = 80
/** 单个种子的抖动上限再大也不超过一个八度，避免数值坏掉时音高飞掉 */
const MAX_SPAN_CENTS = 1200

/**
 * 由种子确定性地算一个 [-span, span] 内的音分偏移。
 *
 * 哈希用 sin 的小数部分，同样的 seed 永远给同样的值 —— 回放与截图里听到的
 * 必须一致。非有限输入退化成 0（不抖），不把 NaN 顺着频率参数传下去。
 */
export function pitchCents(seed: number, spanCents: number): number {
  if (!Number.isFinite(seed) || !Number.isFinite(spanCents)) return 0
  const span = Math.max(0, Math.min(MAX_SPAN_CENTS, spanCents))
  if (span === 0) return 0
  // 先取模再乘：1e308 × 12.9898 会溢出成 Infinity，sin(Infinity) 是 NaN，
  // 那才是真的把坏值送进频率。取模后仍是确定性的，只是大种子会折叠相位。
  const s = seed % 1e9
  const x = Math.sin(s * 12.9898 + 78.233) * 43758.5453
  const frac = x - Math.floor(x)
  return (frac * 2 - 1) * span
}

/** 按音分移调：每 1200 音分是一个八度。非有限频率或非正频率退化成 0 */
export function detunedFreq(freq: number, cents: number): number {
  if (!Number.isFinite(freq) || freq <= 0) return 0
  if (!Number.isFinite(cents)) return freq
  // 移调上限与抖动上限对齐：1e9 音分会让 2^n 溢出成 Infinity，夹到一个八度内
  const c = Math.max(-MAX_SPAN_CENTS, Math.min(MAX_SPAN_CENTS, cents))
  const result = freq * Math.pow(2, c / 1200)
  // 1e308 × 2 会把有限的输入乘成 Infinity。宁可保留原频率也不要把
  // Infinity 送进 Web Audio 的 frequency 参数（那会让整个声部静音）。
  return Number.isFinite(result) ? result : freq
}

/** 命中材质。**demo 自创**：同一个 hit 音，砍在肉上和砍在铠甲上不该是一个动静 */
export type HitMaterial = 'flesh' | 'metal' | 'wood' | 'stone' | 'cloth'

/** 相对肉感的音分偏移。正=更亮更高，负=更闷更低（demo 自创，非官方数值） */
export const MATERIAL_SEMITONES: Record<HitMaterial, number> = {
  flesh: 0,
  metal: 7,
  wood: 3,
  stone: -5,
  cloth: -7,
}

/**
 * 按材质把基频移调。未知 id 与原型链键（toString / __proto__）一律当无偏移，
 * 这些键是真值，直接查表会把函数当数字用。
 */
export function pitchForMaterial(base: number, material: HitMaterial): number {
  if (!Number.isFinite(base) || base <= 0) return 0
  const semitones = Object.prototype.hasOwnProperty.call(MATERIAL_SEMITONES, material)
    ? MATERIAL_SEMITONES[material] : 0
  return detunedFreq(base, semitones * 100)
}
