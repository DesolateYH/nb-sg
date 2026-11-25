import type Phaser from 'phaser'
import {
  weatherAt, weatherName, WEATHER_IDS, type Weather, type WeatherId,
} from '../../shared/weather'
import type { Wind } from './ambient'
import { mix } from './light'
import { dayTimeOf, dayPhase, skyOf } from './sky'
import { Y_SCALE } from './project'

/**
 * 天气的画法。
 *
 * 三条约束：
 *   1. **画在屏幕空间**，跟着摄像机走（scrollFactor 0）。雨与雾是「镜头与
 *      世界之间的那层空气」，不是世界里的物件 —— 世界空间画的话地图放大到
 *      9600 之后要铺满全图，白铺一百倍的面积
 *   2. **不建对象**。三种天气共用一块常驻 Graphics + 一层色罩，每帧 clear
 *      重画。雨丝几十根、雾几团，都是纯几何
 *   3. **不挡该看清的东西**。最浓时也要看得见脚边有没有怪 —— 这和 sky.ts
 *      把夜色封顶在 0.46 是同一条理由
 *
 * 「画多少、画多浓」由 shared/weather.ts 的纯函数给，这里只管怎么画。
 */

/** 雨丝几根（最浓时）。太多会糊住整个屏幕 */
const RAIN_MAX = 70
/** 雾团几块 */
const FOG_MAX = 14
/** 扬尘的沙粒几颗 */
const DUST_MAX = 46

/** 各种天气的全屏色罩：色 + 最浓时的 alpha */
const VEIL: Record<WeatherId, { color: number; alpha: number }> = {
  clear: { color: 0x000000, alpha: 0 },
  // 雨：压暗、去饱和，往冷蓝走
  rain: { color: 0x415a72, alpha: 0.2 },
  // 雾：提亮、往灰白走。雾是**亮**的，压暗就成了阴天
  fog: { color: 0xc8d2d6, alpha: 0.28 },
  // 扬尘：往土黄走，最浓那一档比雨还重 —— 沙尘本来就该看不清
  dust: { color: 0xb99a63, alpha: 0.3 },
}

/** 确定式伪随机，和 statusAura / castCharge 同一套 */
function hash(i: number): number {
  const s = Math.sin(i * 41.13 + 7.31) * 43758.5453
  return s - Math.floor(s)
}

/**
 * 雨丝的倾角。**demo 自创**，无官方数值出处。
 *
 * 倾角只问全局风（ambient.ts 的 windAt）：风往右吹，雨就往右下斜。
 * 原来写死的 -0.28 是往左斜的，和风的去向相反 —— 画面里草往一边倒、
 * 雨往另一边斜，读者不会说哪里不对，但会觉得这场雨是贴上去的。
 *
 * 只取方向（x / |wind|），不乘 gust：阵风让摆动幅度变，不该让雨忽然换角度。
 * 非有限入参退化成竖直雨，不把 NaN 送进 Graphics。
 */
export function rainTilt(wind: Wind): number {
  if (!wind || !Number.isFinite(wind.x) || !Number.isFinite(wind.y)) return 0
  const len = Math.hypot(wind.x, wind.y)
  if (!(len > 0)) return 0
  const MAX = 0.6
  return Math.min(MAX, Math.max(-MAX, (wind.x / len) * MAX))
}

/**
 * 画一帧天气。`w` 由 weatherAt(tick) 给，`timeMs` 用来驱动运动。
 * (vw, vh) 是屏幕尺寸 —— 这一层活在屏幕空间。
 * `wind` 可选：传入时雨丝顺风斜；不传时保留原来的固定倾角。
 *
 * **调用方负责把 g 与 veil 的 scrollFactor 设成 0。**
 */
export function drawWeather(
  g: Phaser.GameObjects.Graphics,
  w: Weather, timeMs: number, vw: number, vh: number, wind?: Wind,
): void {
  // 不传风时仍走老倾角 -0.28，既有调用方（含单测）画法逐字不变
  const tilt = wind ? rainTilt(wind) : -0.28

  g.clear()
  if (w.strength <= 0.001) return
  // 画布被隐藏、或容器在布局中还没量出尺寸的那一帧，视口会是 0。
  // 下面的 `% vw` / `% vh` 会得到 NaN，之后每一根雨丝、每一颗沙粒都带着
  // NaN 坐标进 Graphics —— 不抛错，只静默画出一层垃圾。整层跳过才对。
  if (!Number.isFinite(vw) || !Number.isFinite(vh) || vw <= 0 || vh <= 0) return
  switch (w.id) {
    case 'rain': {
      // 雨丝：斜向下的短线。**倾角固定**，风向不变才读得出是同一场雨。
      // 纵向速度远大于横向，所以画出来是「细而长」的线，不是雪
      const n = Math.round(RAIN_MAX * w.strength)
      for (let i = 0; i < n; i++) {
        const sx = hash(i * 2 + 1)
        const sp = 900 + hash(i * 2 + 2) * 700
        const y = ((timeMs / 1000) * sp + sx * vh * 3) % (vh + 80) - 40
        const x = (sx * vw + y * 0.28) % vw
        const len = 12 + hash(i + 91) * 16
        g.lineStyle(1.2, 0xdfe9f2, 0.18 + 0.3 * w.strength)
        g.lineBetween(x, y, x + tilt * len, y + len)
      }
      // 地上的溅点：贴地的小横线，让雨「落到了地上」而不是穿过地面
      const splashes = Math.round(14 * w.strength)
      for (let i = 0; i < splashes; i++) {
        const t = ((timeMs / 520) + hash(i + 301)) % 1
        const x = hash(i * 3 + 7) * vw
        const y = hash(i * 3 + 8) * vh
        const r = 2 + t * 7
        g.lineStyle(1, 0xdfe9f2, (1 - t) * 0.35 * w.strength)
        g.strokeEllipse(x, y, r * 2, r * 2 * Y_SCALE)
      }
      break
    }
    case 'fog': {
      // 雾：几团横向漂移的大椭圆。**很淡、很大、很慢** —— 小而快的团
      // 读作烟，不是雾
      const n = Math.round(FOG_MAX * w.strength)
      for (let i = 0; i < n; i++) {
        const sp = 12 + hash(i + 11) * 18
        const x = ((timeMs / 1000) * sp + hash(i * 2 + 3) * vw * 2) % (vw + 600) - 300
        const y = hash(i * 2 + 4) * vh
        const rw = 180 + hash(i + 55) * 220
        g.fillStyle(0xe6eef0, 0.05 + 0.06 * w.strength)
        g.fillEllipse(x, y, rw, rw * 0.32)
      }
      break
    }
    case 'dust': {
      // 扬尘：横着刮过去的沙粒 + 几道长条的风纹。横向速度远大于纵向 ——
      // 那是它和雨最大的分别
      const n = Math.round(DUST_MAX * w.strength)
      for (let i = 0; i < n; i++) {
        const sp = 260 + hash(i + 5) * 420
        const x = ((timeMs / 1000) * sp + hash(i * 2 + 9) * vw * 2) % (vw + 60) - 30
        const y = (hash(i * 2 + 10) * vh + Math.sin(timeMs / 700 + i) * 12) % vh
        g.fillStyle(0xd9c08a, 0.25 + 0.35 * w.strength)
        g.fillCircle(x, y, 1 + hash(i + 77) * 1.8)
      }
      const streaks = Math.round(7 * w.strength)
      for (let i = 0; i < streaks; i++) {
        const sp = 520 + hash(i + 21) * 300
        const x = ((timeMs / 1000) * sp + hash(i + 33) * vw * 2) % (vw + 200) - 100
        const y = hash(i + 44) * vh
        g.lineStyle(1.4, 0xc9ab74, 0.12 + 0.2 * w.strength)
        g.lineBetween(x, y, x + 60 + hash(i + 66) * 70, y + 3)
      }
      break
    }
    default:
      break
  }
}

/**
 * 地面被淋湿的程度。**demo 自创**，无官方数值出处。
 *
 * 雨把地面压暗、往上盖一层冷灰；扬尘落一层土也略微发暗；雾不湿，
 * 晴天当然也不湿。色罩只说「空气是什么色」，湿是说「地面被雨改了色」——
 * 少这一层的话雨天的草地和晴天一模一样，只是屏幕前多了几根雨丝。
 */
const WET_COLOR = 0x2a3a45

export function wetnessOf(w: Weather): number {
  if (!w || typeof w !== 'object' || !Number.isFinite(w.strength)) return 0
  // 与 VEIL 同源的守门：原型链键不算天气，未知 id 退化成不湿
  if (!Object.prototype.hasOwnProperty.call(VEIL, w.id)) return 0
  const s = Math.min(1, Math.max(0, w.strength))
  if (w.id === 'rain') return s * 0.8
  if (w.id === 'dust') return s * 0.3
  return 0
}

/** 湿地面那一层的参数。单独导出，供逐块画地面的调用方按需再叠一层 */
export function wetVeil(w: Weather): { color: number; alpha: number } {
  return { color: WET_COLOR, alpha: 0.16 * wetnessOf(w) }
}

/**
 * 镜头前的总遮蔽读数：全屏色罩与湿地面罩是两层独立叠加的半透明膜，
 * 按 1-(1-a)(1-b) 合成而非把 alpha 直接相加（相加会越过 1 变成全黑）。
 * 只供表现面板/图例显示「视野几成」，不参与任何玩法判定。
 */
export function veilCover(w: Weather): number {
  const sky = weatherVeil(w).alpha
  const ground = wetVeil(w).alpha
  return Math.min(1, Math.max(0, 1 - (1 - sky) * (1 - ground)))
}

/**
 * 整屏最终色罩：天色与天气两层从同一 tick 现算后叠成一层给调用方。
 *
 * 天色说「一天里的哪个时候」，天气说「镜头与地面之间那层空气」，两者互不
 * 替代。GameScene 原本要把两层矩形各自 setFillStyle，这里把合并结果算好，
 * 调用方仍可只用一层；分项字段留着供面板核对。不进协议 —— 两端同 tick 同值。
 */
export interface ScreenVeil {
  color: number
  alpha: number
  /** 天气那一层自身的遮蔽读数（不含天色） */
  weatherCover: number
  skyColor: number
  skyAlpha: number
  weatherAlpha: number
}

export function screenVeil(tick: number): ScreenVeil {
  const sky = skyOf(dayTimeOf(tick))
  const weather = weatherAt(tick)
  const veil = weatherVeil(weather)
  const alpha = Math.min(1, 1 - (1 - sky.alpha) * (1 - veil.alpha))
  const share = alpha > 0 ? veil.alpha / alpha : 0
  return {
    color: mix(sky.color, veil.color, share),
    alpha,
    weatherCover: veilCover(weather),
    skyColor: sky.color,
    skyAlpha: sky.alpha,
    weatherAlpha: veil.alpha,
  }
}

/** 遮蔽读数写成整数百分比，供面板一眼读出「视野几成」。 */
export function veilPercent(w: Weather): number {
  return Math.round(veilCover(w) * 100)
}

/** 四种天气的遮蔽图例：名称取既有 weatherName，浓度取满强度遮蔽，不另抄常量。 */
export interface VeilLegendRow {
  id: WeatherId
  label: string
  color: number
  cover: number
}

export function veilLegend(): VeilLegendRow[] {
  return WEATHER_IDS.map((id) => {
    const full: Weather = { id, strength: 1 }
    return {
      id,
      label: weatherName(id),
      color: weatherVeil(full).color,
      cover: veilCover(full),
    }
  })
}

/** 单条天气面板文案。坏对象/未知 id 退化成晴天，不把原型链键写进玩家看的文本。 */
export function veilCaption(w: Weather): string {
  const id = w && typeof w === 'object' && typeof w.id === 'string' ? w.id : 'clear'
  return `${weatherName(id as WeatherId)} · 遮蔽${veilPercent(w)}%`
}

/** 整屏状态行：时辰 + 天气 + 合成遮蔽。坏 tick 与晴天天同读法。 */
export function screenVeilCaption(tick: number): string {
  const phase = dayPhase(dayTimeOf(tick))
  const weather = weatherAt(tick)
  return `${phase} · ${weatherName(weather.id)} · 遮蔽${Math.round(screenVeil(tick).alpha * 100)}%`
}

/** 这一刻的全屏色罩。与 sky 那层叠在一起 —— 两层各说一件事：天色与天气 */
export function weatherVeil(w: Weather): { color: number; alpha: number } {
  // null / 非对象不能取 w.id —— 调用方拿到的是 tick 现算结果，但防御性守门
  // 要在读 id 之前：裸读 null.id 会抛错中断整层渲染。退化成晴罩即可。
  if (!w || typeof w !== 'object') return { color: VEIL.clear.color, alpha: 0 }
  // 与天气名同源的守门：未知 id / 原型链键在 VEIL 上取不到配置，
  // 裸读 v.color 会抛错中断整层渲染。退化成晴罩（全透明）即可。
  const v = Object.prototype.hasOwnProperty.call(VEIL, w.id) ? VEIL[w.id] : VEIL.clear
  const s = Number.isFinite(w.strength) ? Math.min(1, Math.max(0, w.strength)) : 0
  const wet = wetnessOf(w)
  if (wet <= 0) return { color: v.color, alpha: v.alpha * s }
  // 湿意只把色罩往冷灰推一点、浓度加一点。封顶 0.32：夜里天色已经 0.46，
  // 两层叠过头就看不清脚边的怪了 —— 和 sky.ts 封顶是同一条理由
  return {
    color: mix(v.color, WET_COLOR, wet * 0.5),
    alpha: Math.min(0.32, v.alpha * s + wet * 0.06),
  }
}

/**
 * 脚印的褪色倍率。雨天冲得快、扬尘埋得快，雾天没影响。
 * 这是天气**唯一**碰到的玩法之外的东西，而脚印本来就是纯客户端的表现。
 */
export function trackFadeMul(w: Weather): number {
  if (!w || typeof w !== 'object' || !Number.isFinite(w.strength)) return 1
  if (w.id === 'rain') return 1 + 1.6 * w.strength
  if (w.id === 'dust') return 1 + 1.1 * w.strength
  return 1
}

/**
 * R5 色罩审计：可注入假表自证体检有效，真表零问题。
 * 与 gateNetwork / underworld 的审计同一口径 —— 纯读取、问题清单可复现。
 */
export type VeilTable = Readonly<Record<string, { color: number; alpha: number }>>

export function auditVeilData(table: VeilTable | null | undefined): string[] {
  const problems: string[] = []
  if (!table || typeof table !== 'object') return ['表非法']
  for (const id of WEATHER_IDS) {
    if (!Object.prototype.hasOwnProperty.call(table, id)) { problems.push(`${id} 缺键`); continue }
    const v = table[id]
    if (!v || typeof v !== 'object') { problems.push(`${id} 项非法`); continue }
    if (!Number.isInteger(v.color) || v.color < 0 || v.color > 0xffffff) problems.push(`${id} 色非法`)
    if (!Number.isFinite(v.alpha) || v.alpha < 0 || v.alpha > 1) problems.push(`${id} 浓度越界`)
  }
  const clear = table.clear
  if (clear && Number.isFinite(clear.alpha) && clear.alpha !== 0) problems.push('clear 浓度应为 0')
  return problems
}

export interface VeilAudit {
  ok: boolean
  problems: string[]
  ids: number
  deterministic: boolean
  frozen: boolean
}

/** 整域色罩审计：表数据干净、所有 id×强度读数有限且确定、原型键退化晴罩、表冻结。 */
export function auditVeil(): VeilAudit {
  const problems = auditVeilData(VEIL)
  let deterministic = true
  for (const id of WEATHER_IDS) {
    for (const s of [0, 0.25, 0.5, 0.75, 1]) {
      const x: Weather = { id, strength: s }
      const a = weatherVeil(x)
      const b = weatherVeil(x)
      const ca = veilCover(x)
      const cb = veilCover(x)
      if (a.color !== b.color || a.alpha !== b.alpha || ca !== cb
        || veilPercent(x) !== veilPercent(x)) deterministic = false
      if (!Number.isFinite(a.color) || !Number.isFinite(a.alpha)
        || !Number.isFinite(ca) || ca < 0 || ca > 1) problems.push(`${id} 读数非法`)
    }
  }
  for (const bad of ['__proto__', 'toString', 'storm']) {
    const x = { id: bad, strength: 1 } as unknown as Weather
    const v = weatherVeil(x)
    if (v.color !== VEIL.clear.color || v.alpha !== 0) problems.push(`${bad} 未退化晴罩`)
  }
  const frozen = Object.isFrozen(VEIL) && Object.values(VEIL).every((v) => Object.isFrozen(v))
  return {
    ok: problems.length === 0 && deterministic,
    problems,
    ids: WEATHER_IDS.length,
    deterministic,
    frozen,
  }
}

// 色罩表是全局常量：外部误改一档浓度会让所有天气读数悄悄漂移。
for (const v of Object.values(VEIL)) Object.freeze(v)
Object.freeze(VEIL)

export { weatherAt }
