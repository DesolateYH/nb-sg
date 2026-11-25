/**
 * 九域全域气候 —— 每域一条确定性天气轮换，外加一道扫过全域的锋面。
 *
 * 为什么单独一层：旧的 shared/weather.ts 只按 tick 给中州一幅色罩；九域地图铺开后，
 * 北漠与南疆同 tick 却是同一场雨就不像两个地方。本层按域在 3×3 格栅里的位置
 * 派生相位与周期倍率，九条轮换各不相同但两端可复算；锋面在世界横向扫过，
 * 域内坐标与域归属全部交给 worldBounds 现算。
 *
 * 与旧天气同一套论证：tick 已在快照里，两端从同一个 tick 算同一场天气，
 * 不进协议、不进存档。天气仍只作表现，不进战斗判定。
 *
 * ⚠ 气候偏向、相位/周期倍率、锋面周期与宽度均为 run5 蓝图下的 demo 自创
 *   （官方无九域，也无全域锋面系统）；天气 id 复用 shared/weather 的既有联合类型。
 */
import { TICK_RATE } from '../constants'
import { WEATHER_IDS, rampEase, type WeatherId } from '../weather'
import {
  ALL_PROVINCES, GREATER_W, provinceAt, provinceCell, type ProvinceId,
} from './worldBounds'

export interface WorldWeather {
  province: ProvinceId
  id: WeatherId
  /** 0..1，渐入渐出由 rampEase 给出；晴恒为 0 */
  strength: number
}

export interface ProvinceClimate {
  id: ProvinceId
  name: string
  phase: number
  periodMul: number
  bias: WeatherId
  cycle: readonly WeatherId[]
}

/** 一轮天气 9 槽，每槽 360 tick = 18 秒；九槽与偏向天气个数互质 */
export const WORLD_WEATHER_SLOTS = 9
export const SLOT_TICKS = TICK_RATE * 18

/** 旧天气的轮换骨架；第 5 槽被各域偏向天气替换，使九域互相区分 */
const CYCLE: readonly WeatherId[] = [
  'clear', 'rain', 'clear', 'fog', 'clear', 'dust', 'clear', 'rain', 'clear',
]

interface ClimateSeed { name: string; periodMul: number; bias: WeatherId }

/** 九域气候种子：北多雾、南多雨、西多尘；中州维持旧地图的中性口径 */
const SEEDS: Record<ProvinceId, ClimateSeed> = {
  beimo: { name: '寒漠', periodMul: 1, bias: 'fog' },
  tianqiong: { name: '凌霄', periodMul: 2, bias: 'fog' },
  donglai: { name: '东莱', periodMul: 1, bias: 'rain' },
  xichui: { name: '西陲', periodMul: 2, bias: 'dust' },
  zhongzhou: { name: '中州', periodMul: 1, bias: 'clear' },
  donghai: { name: '东海', periodMul: 3, bias: 'rain' },
  huoshan: { name: '火山', periodMul: 1, bias: 'dust' },
  youxu: { name: '幽墟', periodMul: 2, bias: 'fog' },
  nanjiang: { name: '南疆', periodMul: 3, bias: 'rain' },
}

function makeClimate(id: ProvinceId): ProvinceClimate {
  const seed = SEEDS[id]
  const cell = provinceCell(id)!
  const cycle = Object.freeze(CYCLE.map((w, i) => (i === 4 ? seed.bias : w)))
  return Object.freeze({
    id,
    name: seed.name,
    phase: cell.col * 337 + cell.row * 191,
    periodMul: seed.periodMul,
    bias: seed.bias,
    cycle,
  })
}

const CLIMATES = new Map<ProvinceId, ProvinceClimate>()
for (const id of ALL_PROVINCES) CLIMATES.set(id, makeClimate(id))

/** 域 id → 气候；未知 id（含原型链键）返回 null */
export function climateOf(id: string): ProvinceClimate | null {
  if (typeof id !== 'string') return null
  return CLIMATES.get(id as ProvinceId) ?? null
}

function validTick(tick: number): boolean {
  // 超过 MAX_SAFE_INTEGER 后 tick+phase 会丢精度，取模落到哪个槽已经不可靠；
  // 两端虽然都跑 JS，但「同一 tick」不再能被当作可靠输入，fail closed。
  return Number.isFinite(tick) && Number.isInteger(tick)
    && tick >= 0 && tick <= Number.MAX_SAFE_INTEGER
}

/**
 * 某域此刻的天气。相位由格栅坐标派生、周期倍率由气候种子给出，
 * 所以相邻域不会同步变天；强度走与旧天气同源的 smootherstep 包络。
 */
export function worldWeatherAt(id: string, tick: number): WorldWeather | null {
  const climate = climateOf(id)
  if (!climate || !validTick(tick)) return null
  const period = SLOT_TICKS * WORLD_WEATHER_SLOTS * climate.periodMul
  const phase = (tick + climate.phase) % period
  const slotTicks = SLOT_TICKS * climate.periodMul
  const index = Math.floor(phase / slotTicks)
  const weatherId = climate.cycle[index]
  const into = phase % slotTicks
  const rampTicks = Math.round(slotTicks * 0.22)
  const strength = weatherId === 'clear' ? 0
    : rampEase(Math.min(1, Math.min(into, slotTicks - into) / rampTicks))
  return { province: climate.id, id: weatherId, strength }
}

/** 锋面横扫全域的周期：4 分钟一轮，自西向东 */
export const FRONT_PERIOD_TICKS = TICK_RATE * 4 * 60
const FRONT_CYCLE: readonly WeatherId[] = ['rain', 'fog', 'dust']
const FRONT_RAMP_TICKS = TICK_RATE * 15

export interface WeatherFront {
  id: string
  weather: WeatherId
  /** 世界横坐标，从 0 扫到 GREATER_W 后回卷 */
  x: number
  width: number
  strength: number
}

/** 此刻的锋面；坏 tick 返回 null，不给一个会静默画坏的位置 */
export function weatherFrontAt(tick: number): WeatherFront | null {
  if (!validTick(tick)) return null
  const index = Math.floor(tick / FRONT_PERIOD_TICKS)
  const into = tick % FRONT_PERIOD_TICKS
  const strength = rampEase(Math.min(1, Math.min(into, FRONT_PERIOD_TICKS - into) / FRONT_RAMP_TICKS))
  return {
    id: `front-${index}`,
    weather: FRONT_CYCLE[((index % FRONT_CYCLE.length) + FRONT_CYCLE.length) % FRONT_CYCLE.length],
    x: (into / FRONT_PERIOD_TICKS) * GREATER_W,
    width: GREATER_W * 0.08,
    strength,
  }
}

/**
 * 世界坐标的天气：先按域取底天气，锋面带内且非晴天时覆盖，取两者更强的强度。
 * 坐标换算与域归属一律走 worldBounds，本层不抄坐标表。
 */
export function weatherAtWorld(x: number, y: number, tick: number): WorldWeather | null {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !validTick(tick)) return null
  const province = provinceAt(x, y)
  if (!province) return null
  const base = worldWeatherAt(province, tick)!
  const front = weatherFrontAt(tick)!
  if (front.weather === 'clear' || front.strength <= 0
    || Math.abs(x - front.x) > front.width) return base
  return {
    province,
    id: front.weather,
    strength: Math.max(base.strength, front.strength),
  }
}

/** 单次窗口最多给多少槽：坏调用方塞一个巨大区间也不能让循环空转到超时 */
export const MAX_WEATHER_WINDOW_SLOTS = 64

export interface WeatherWindowRow {
  /** 该槽的起始 tick */
  tick: number
  weather: WorldWeather
}

/**
 * 一段时间内逐槽的天气读数。边界口径：坏 id / 坏 tick / 倒序 / 零长 / 超过
 * MAX_WEATHER_WINDOW_SLOTS 一律返回空数组，不截断出一个「看着够用」的半窗口。
 * 每行都直接走 worldWeatherAt，窗口与单点查询不会各算一套。
 */
export function worldWeatherWindow(
  id: string, fromTick: number, toTick: number,
): WeatherWindowRow[] {
  const climate = climateOf(id)
  if (!climate || !validTick(fromTick) || !validTick(toTick) || toTick <= fromTick) return []
  const slotTicks = SLOT_TICKS * climate.periodMul
  const first = Math.floor(fromTick / slotTicks) * slotTicks
  const out: WeatherWindowRow[] = []
  for (let t = first; t < toTick; t += slotTicks) {
    if (out.length >= MAX_WEATHER_WINDOW_SLOTS) return []
    if (t < fromTick) continue
    const weather = worldWeatherAt(id, t)
    if (!weather) return []
    out.push({ tick: t, weather })
  }
  return out
}
