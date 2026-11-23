/**
 * 综合声景。**demo 自创**：把前面几轮的纯函数接成一条读数——
 * 环境音（昼夜 + 天气）经战斗 ducking 压低后再翻成声部。
 *
 * 它仍然是纯数据：给一个 tick 和战斗强度，得到「此刻该响什么、多响」，
 * 发声端照单播放即可。所有参数无官方出处。
 */
import { ambientMix, ambientVoices, type AmbientMix } from './ambient'
import { duckGain } from './fade'
import type { Voice } from './sfx'

/** 满战斗时保留的环境底噪比例。demo 自创 */
export const DEFAULT_DUCK_FLOOR = 0.25

export interface Soundscape {
  /** 未经 ducking 的原始风雨强度 */
  ambient: AmbientMix
  /** ducking 后的风/雨增益 */
  windGain: number
  rainGain: number
  /** 按最终增益构造的环境音声部 */
  voices: Voice[]
}

/**
 * 这一刻的综合声景读数。
 * 坏 tick 走 ambientMix 的静音退化；坏战斗强度当 0（不让位）；
 * 坏地板当默认值。输出增益始终有限且在 0..1。
 */
export function soundscapeAt(
  tick: number, combat: number, floor: number = DEFAULT_DUCK_FLOOR,
): Soundscape {
  const ambient = ambientMix(tick)
  const safeCombat = Number.isFinite(combat) ? combat : 0
  const safeFloor = Number.isFinite(floor) ? floor : DEFAULT_DUCK_FLOOR
  // 用 duckGain(1, …) 取「让位系数」：战斗 0 → 1（原样），满战斗 → floor
  const factor = duckGain(1, safeCombat, safeFloor)
  const windGain = ambient.wind * factor
  const rainGain = ambient.rain * factor
  return {
    ambient,
    windGain,
    rainGain,
    voices: ambientVoices({ wind: windGain, rain: rainGain }),
  }
}
