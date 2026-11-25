/**
 * 全域时钟 —— 域时差、晨昏相位与历法日序。
 *
 * 权威时间轴仍是快照里的 tick（20Hz，一天 DAY_LENGTH_S=480 秒 = 9600 tick），
 * 两端从同一个 tick 各算各的，不进协议、不进存档。这一层只回答三件事：
 *   1. 某一域此刻的本地钟点（域时差只挪钟面，不改"第几天"）；
 *   2. 本地钟点落在拂晓/白昼/黄昏/夜的哪一段（晨昏表）；
 *   3. 全域的日序（历法），供历法/节庆文案派生。
 *
 * ⚠ 各域时差（小时偏移）、四相的起止钟点与全部文案都是 demo 自创（官方无时差/
 * 晨昏系统）；结构性部分只有"一天=DAY_TICKS"与九域 id，沿用既有常量与 provinces。
 */
import { DAY_LENGTH_S, TICK_RATE } from '../constants'
import { provinceOf, type ProvinceId } from './provinces'

/** 一天的 tick 数：与季节/昼夜共用同一条时间轴。 */
export const DAY_TICKS = DAY_LENGTH_S * TICK_RATE

/** 一个"域时小时"折成的 tick 数（一天 24 域时）。 */
const TICKS_PER_HOUR = DAY_TICKS / 24

export type ClockPhaseId = 'dawn' | 'day' | 'dusk' | 'night'

export interface ClockPhase {
  id: ClockPhaseId
  name: string
  /** 该相位在本地一天中的起始 tick（整数界点） */
  startTick: number
  flavor: string
}

/**
 * 四相按起始 tick 升序排列；查表取"startTick <= 钟点"的最后一个，
 * 钟点小于首个界点（0.20 天之前）时落到末相 night，使夜段跨过 0 点连续。
 */
export const CLOCK_PHASES: readonly ClockPhase[] = [
  { id: 'dawn', name: '拂晓', startTick: 1920, flavor: '天边泛白，露气未散。' },
  { id: 'day', name: '白昼', startTick: 2880, flavor: '日头高悬，行路无碍。' },
  { id: 'dusk', name: '黄昏', startTick: 6720, flavor: '残阳压山，该寻落脚处了。' },
  { id: 'night', name: '夜', startTick: 7680, flavor: '夜色深沉，幽墟的门缝里透出微光。' },
] as const

/** 九域时差（域时小时，demo 自创）。东早西晚，中州为 0。 */
const HOUR_OFFSET: Record<ProvinceId, number> = {
  beimo: 2, tianqiong: 1, donglai: -2,
  xichui: 1, zhongzhou: 0, donghai: -1,
  huoshan: 1, youxu: 0, nanjiang: -1,
}

/**
 * 按域 id 取时差小时。id 是外部输入，先经 provinceOf 的 hasOwnProperty 守门，
 * 未知 id / 原型链键 / 非字符串一律按 0（中州钟点）处理，不产出 undefined。
 */
export function provinceHourOffset(id: string): number {
  const p = provinceOf(id)
  if (!p) return 0
  return HOUR_OFFSET[p.id] ?? 0
}

/** 按本地一天内的 tick 取相位；非有限/负数按 0 处理。 */
export function phaseAtTick(inDay: number): ClockPhase {
  const t = Number.isFinite(inDay) ? Math.max(0, inDay) : 0
  let found = CLOCK_PHASES[CLOCK_PHASES.length - 1]
  for (const p of CLOCK_PHASES) {
    if (t >= p.startTick) found = p
    else break
  }
  return found
}

export interface LocalClock {
  /** 本地一天内的 tick，落在 [0, DAY_TICKS) */
  inDay: number
  /** 全域日序（从 tick 算，不被时差改动），非负 */
  day: number
  /** 本域时差折算的 tick 数 */
  offsetTicks: number
  /** 本地钟点，落在 [0, 24) */
  localHour: number
  /** 输入 tick 是否合法 */
  valid: boolean
}

/**
 * 把权威 tick + 域时差换成该域本地钟点。
 * tick 必须是非负有限整数（与快照一致），否则退化成中州零点，不传播 NaN。
 * 负的时差可能让 raw 为负，用双取模把 inDay 折回正区间；day 仍按权威 tick 算。
 */
export function localClockOf(tick: number, id: string): LocalClock {
  const valid = Number.isFinite(tick) && Number.isInteger(tick) && tick >= 0
  const offsetTicks = provinceHourOffset(id) * TICKS_PER_HOUR
  if (!valid) {
    return { inDay: 0, day: 0, offsetTicks: 0, localHour: 0, valid: false }
  }
  const day = Math.floor(tick / DAY_TICKS)
  const raw = tick + offsetTicks
  const inDay = ((raw % DAY_TICKS) + DAY_TICKS) % DAY_TICKS
  return {
    inDay,
    day,
    offsetTicks,
    localHour: (inDay * 24) / DAY_TICKS,
    valid: true,
  }
}

export interface ClockReading extends LocalClock {
  phase: ClockPhase
}

/** 一步拿到某域在某 tick 的晨昏读数。 */
export function clockPhaseAt(tick: number, id: string): ClockReading {
  const clock = localClockOf(tick, id)
  return { ...clock, phase: phaseAtTick(clock.inDay) }
}
