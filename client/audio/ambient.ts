/**
 * 环境音。**demo 自创**：原作没有环境声，这里按「画面在变什么，耳朵就该听到什么」
 * 给风雨与昼夜配一层底噪。所有参数都是拍出来的，没有官方数值出处。
 *
 * 天色与天气本来就是纯函数从 tick 现算的（render/sky.ts、shared/weather.ts），
 * 环境音复用同一条时间轴，所以「天黑了」和「听上去也黑了」天然同步 —— 这正是
 * 视听同步最便宜的做法：不进协议、不进存档，两端各算各的。
 *
 * 该模块只出纯数据，不碰 AudioContext —— 与 sfx.ts 上半段同一套论证。
 */
import { dayTimeOf, skyOf } from '../render/sky'
import { weatherAt } from '../../shared/weather'
import type { Voice } from './sfx'

export interface AmbientMix {
  /** 风声强度，0..1 */
  wind: number
  /** 雨声强度，0..1 */
  rain: number
}

/** 正午底噪。完全为 0 的话从静音过渡进来会「啪」一声 */
const WIND_BASE = 0.08
/** 深夜相对正午多出来的风（demo 自创） */
const WIND_NIGHT = 0.5
/** 雨/雾/尘各自对风声的加成（demo 自创） */
const WIND_RAIN = 0.05
const WIND_FOG = 0.06
const WIND_DUST = 0.2
/** skyOf 的 alpha 封顶 0.46（见 render/sky.ts），拿它当「夜有多深」的现成刻度 */
const SKY_ALPHA_MAX = 0.46

/**
 * 这一刻该有多大的风声与雨声。
 *
 * 非有限 tick 直接全静音：坏时钟不该把 NaN 顺着 audio 增益节点传下去。
 */
export function ambientMix(tick: number): AmbientMix {
  if (!Number.isFinite(tick)) return { wind: 0, rain: 0 }
  const weather = weatherAt(tick)
  const rain = weather.id === 'rain' ? weather.strength : 0
  // 复用天色的 alpha 当夜深刻度，风声就跟着画面一起变，不必另起一套昼夜表
  const night = Math.max(0, Math.min(1, skyOf(dayTimeOf(tick)).alpha / SKY_ALPHA_MAX))
  let wind = WIND_BASE + WIND_NIGHT * night + WIND_RAIN * rain
  if (weather.id === 'dust') wind += WIND_DUST * weather.strength
  else if (weather.id === 'fog') wind += WIND_FOG * weather.strength
  return {
    wind: Math.max(0, Math.min(1, wind)),
    rain: Math.max(0, Math.min(1, rain)),
  }
}

// ── 环境音声部。全部 demo 自创参数：风是低 Q 的长噪声，雨是高中心频率的噪声。
// 低于 AUDIBLE 的层直接不建 —— 为一个强度 0.001 的音去建振荡器纯属浪费。
const WIND_FREQ = 420
const WIND_DUR = 1
const WIND_Q = 0.4
const WIND_GAIN = 0.06
const RAIN_FREQ = 5200
const RAIN_DUR = 0.6
const RAIN_Q = 0.7
const RAIN_GAIN = 0.09
const AUDIBLE = 0.01

/** 把混合强度翻成声部数据。和 SFX 表同一套 Voice 形状，发声端无需另写一条路 */
export function ambientVoices(mix: AmbientMix): Voice[] {
  const wind = Number.isFinite(mix.wind) ? Math.max(0, Math.min(1, mix.wind)) : 0
  const rain = Number.isFinite(mix.rain) ? Math.max(0, Math.min(1, mix.rain)) : 0
  const out: Voice[] = []
  if (wind > AUDIBLE) {
    out.push({
      type: 'noise', freq: WIND_FREQ, dur: WIND_DUR,
      gain: WIND_GAIN * wind, attack: WIND_DUR * 0.3, q: WIND_Q,
    })
  }
  if (rain > AUDIBLE) {
    out.push({
      type: 'noise', freq: RAIN_FREQ, dur: RAIN_DUR,
      gain: RAIN_GAIN * rain, attack: RAIN_DUR * 0.15, q: RAIN_Q,
    })
  }
  return out
}
