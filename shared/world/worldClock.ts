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
import { provinceOf, provinceAt, worldPosOf, PROVINCES, type ProvinceId } from './provinces'
import { waystationOf } from '../waystation'
import { seasonAt, type Season } from './season'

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
  const offsetTicks = provinceHourOffset(id) * TICKS_PER_HOUR
  // 加上时差后仍须是安全整数：否则 tick+offsetTicks 会丢精度，取模得到的
  // inDay 是错的（如 MAX_SAFE_INTEGER + 800 会被四舍五入）。按域分别留足余量。
  const valid = Number.isFinite(tick) && Number.isInteger(tick) && tick >= 0 &&
    tick <= Number.MAX_SAFE_INTEGER - Math.abs(offsetTicks)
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

export interface PhaseSpan {
  id: ClockPhaseId
  /** 起始 tick（含） */
  startTick: number
  /** 结束 tick（不含）；夜相跨 0 点时小于 startTick */
  endTick: number
  /** 相位长度（tick） */
  spanTicks: number
  /** 是否跨过 0 点 */
  wraps: boolean
}

/**
 * 某相位的起止与跨度。四相首尾相接铺满一天：dawn/day/dusk 顺序排布，
 * night 从 7680 到次日 1920，wraps=true 且 endTick 回到首界点。
 * 未知 id 退化成 0 跨度，调用方据此判"无相位"而不必猜。
 */
export function phaseSpanOf(id: string): PhaseSpan {
  const index = CLOCK_PHASES.findIndex((p) => p.id === id)
  if (index < 0) {
    return { id: 'night', startTick: 0, endTick: 0, spanTicks: 0, wraps: false }
  }
  const p = CLOCK_PHASES[index]
  const next = CLOCK_PHASES[(index + 1) % CLOCK_PHASES.length]
  const wraps = next.startTick <= p.startTick
  const endTick = wraps ? CLOCK_PHASES[0].startTick : next.startTick
  const spanTicks = wraps
    ? DAY_TICKS - p.startTick + CLOCK_PHASES[0].startTick
    : endTick - p.startTick
  return { id: p.id, startTick: p.startTick, endTick, spanTicks, wraps }
}

export interface PhaseProgress {
  phase: ClockPhase
  /** 相位内进度，落在 0..1 */
  progress: number
  /** 距本相结束的秒数 */
  remainS: number
}

/**
 * 本地钟点在当前相位里的进度与剩余秒数。夜相跨 0 点：t<1920 时把 into 加上
 * 一天再算，保证 0 点前后进度连续（午夜恰在夜相正中）。非有限/负数按 0 处理。
 */
export function phaseProgressInDay(inDay: number): PhaseProgress {
  const t = Number.isFinite(inDay) ? Math.max(0, inDay) : 0
  const phase = phaseAtTick(t)
  const span = phaseSpanOf(phase.id)
  let into = t - span.startTick
  if (span.wraps && into < 0) into += DAY_TICKS
  into = Math.max(0, Math.min(span.spanTicks, into))
  return {
    phase,
    progress: span.spanTicks > 0 ? into / span.spanTicks : 0,
    remainS: (span.spanTicks - into) / TICK_RATE,
  }
}

// ---------- 与既有数据的集成 ----------

export interface PositionClock extends ClockReading {
  /** 坐标落在哪一域；域外 / 非有限坐标为 null */
  provinceId: ProvinceId | null
  /** 坐标是否能解析到一域 */
  positionValid: boolean
}

/**
 * 全域坐标 → 所在域 → 该域本地钟点。坐标必须能经 provinceAt 落到九域之一，
 * 否则保留中州钟点但把 provinceId 置 null、positionValid 置 false —— 不拿一个
 * 域外的假坐标冒充中州驿站。
 */
export function clockAtPosition(x: number, y: number, tick: number): PositionClock {
  const province = Number.isFinite(x) && Number.isFinite(y) ? provinceAt(x, y) : null
  const id: ProvinceId = province?.id ?? 'zhongzhou'
  return {
    ...clockPhaseAt(tick, id),
    provinceId: province?.id ?? null,
    positionValid: !!province,
  }
}

/**
 * 旧地图坐标（0..MAP_W）属于「中州·巴郡」，先用 worldPosOf 换到全域坐标再取钟点。
 * 不能直接把旧坐标喂给 clockAtPosition —— 那会被 provinces 当成北漠格栅的局部坐标。
 */
export function clockAtOldMap(x: number, y: number, tick: number): PositionClock {
  const pos = worldPosOf('zhongzhou', x, y)
  if (!pos) {
    return { ...clockPhaseAt(tick, 'zhongzhou'), provinceId: null, positionValid: false }
  }
  return clockAtPosition(pos.x, pos.y, tick)
}

export interface StationClock extends PositionClock {
  /** 驿站碑名；未知 id 为空串 */
  stationName: string
}

/** 驿站 id → 该站所在域的钟点，站名复用 waystationOf，不另抄一份。 */
export function clockAtWaystation(id: string, tick: number): StationClock {
  const w = waystationOf(id)
  if (!w) {
    return { ...clockAtPosition(NaN, NaN, tick), stationName: '' }
  }
  return { ...clockAtOldMap(w.x, w.y, tick), stationName: w.name }
}

export interface CalendarStamp {
  /** 全域日序（从 tick 现算） */
  day: number
  season: Season
  phase: ClockPhase
  /** 中州本地钟点 */
  localHour: number
  text: string
}

/**
 * 历法读数：日序 + 四季（复用 seasonAt）+ 晨昏（复用中州钟点）拼成一行文案。
 * 全部从 tick 现算，两端同值，不进协议、不进存档。
 */
export function calendarOf(tick: number): CalendarStamp {
  const reading = clockPhaseAt(tick, 'zhongzhou')
  const season = seasonAt(tick)
  return {
    day: reading.day,
    season,
    phase: reading.phase,
    localHour: reading.localHour,
    text: `第 ${reading.day + 1} 日 · ${season.name} · ${reading.phase.name}`,
  }
}

// ---------- 派生 / 呈现 ----------

const PHASE_COLOR: Record<ClockPhaseId, number> = {
  dawn: 0xffcf8a, day: 0xfff3c4, dusk: 0xff9a5c, night: 0x3a4a78,
}

/** 把域时小时（0..24）拼成 HH:MM；非有限归零，跨 24 折回一天内。 */
export function formatClockHour(localHour: number): string {
  if (!Number.isFinite(localHour)) return '00:00'
  const h = ((localHour % 24) + 24) % 24
  const minutes = Math.floor(h * 60 + 1e-9)
  const hh = Math.floor(minutes / 60) % 24
  const mm = ((minutes % 60) + 60) % 60
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

export interface ClockLegendRow {
  id: ClockPhaseId
  name: string
  startTick: number
  endTick: number
  spanTicks: number
  /** 本地钟点区间，夜相形如 19:12–04:48 */
  hours: string
  wraps: boolean
  color: number
  flavor: string
}

/** 晨昏图例：四相的界点、本地钟点区间、色号与文案，全从 CLOCK_PHASES 派生。 */
export function clockLegendRows(): ClockLegendRow[] {
  return CLOCK_PHASES.map((p) => {
    const span = phaseSpanOf(p.id)
    return {
      id: p.id,
      name: p.name,
      startTick: p.startTick,
      endTick: span.endTick,
      spanTicks: span.spanTicks,
      hours: `${formatClockHour((p.startTick * 24) / DAY_TICKS)}` +
        `–${formatClockHour((span.endTick * 24) / DAY_TICKS)}`,
      wraps: span.wraps,
      color: PHASE_COLOR[p.id],
      flavor: p.flavor,
    }
  })
}

/** 一行状态读数：域名 · 相位 · 本地钟点 · 本段剩余秒数。 */
export function clockStatusText(tick: number, id: string): string {
  const reading = clockPhaseAt(tick, id)
  const name = provinceOf(id)?.name ?? '中州'
  const prog = phaseProgressInDay(reading.inDay)
  return `${name} · ${reading.phase.name} · ` +
    `${formatClockHour(reading.localHour)} · 本段余 ${prog.remainS.toFixed(1)}s`
}

/** 本地钟点对应的全局 tick（时差反解 + 折回一天），与 localClockOf 互逆。 */
export function globalTickOfLocal(id: string, localTick: number): number {
  if (!Number.isFinite(localTick)) return 0
  const off = provinceHourOffset(id) * TICKS_PER_HOUR
  return ((localTick - off) % DAY_TICKS + DAY_TICKS) % DAY_TICKS
}

export interface DawnDuskRow {
  id: ProvinceId
  name: string
  offsetHours: number
  dawnTick: number
  dayTick: number
  duskTick: number
  nightTick: number
  dawnClock: string
}

/** 九域晨昏表：每域四个相位的全局 tick 由本地界点反解时差得到，本地钟点相同。 */
export function dawnDuskTable(): DawnDuskRow[] {
  return PROVINCES.map((p) => {
    const offsetHours = provinceHourOffset(p.id)
    const invert = (local: number): number =>
      ((local - offsetHours * TICKS_PER_HOUR) % DAY_TICKS + DAY_TICKS) % DAY_TICKS
    return {
      id: p.id,
      name: p.name,
      offsetHours,
      dawnTick: invert(CLOCK_PHASES[0].startTick),
      dayTick: invert(CLOCK_PHASES[1].startTick),
      duskTick: invert(CLOCK_PHASES[2].startTick),
      nightTick: invert(CLOCK_PHASES[3].startTick),
      dawnClock: formatClockHour((CLOCK_PHASES[0].startTick * 24) / DAY_TICKS),
    }
  })
}

// ---------- 不变量审计 ----------

export interface WorldClockAudit {
  ok: boolean
  samples: number
  mismatch: string[]
}

/** 固定种子 LCG：审计可复现，调用顺序不影响结果。 */
function auditRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * 全域时钟的一致性抽查：静态表（四相跨度铺满一天、界点自洽、九域晨昏表反解
 * 一致）每次都查；随机样本检查本地钟点有界、日序与权威 tick 一致、时差反解
 * 可往返、相位/进度/状态文案/历法都从同一 tick 派生且两次调用完全相同。
 * samples 非整数 / 负数按 0，上限 1000 防跑飞。纯函数，不改任何状态。
 */
export function worldClockAudit(samples = 200): WorldClockAudit {
  const total = Number.isInteger(samples) ? Math.max(0, Math.min(1000, samples)) : 0
  const mismatch: string[] = []

  const spanTotal = CLOCK_PHASES.reduce(
    (sum, p) => sum + phaseSpanOf(p.id).spanTicks, 0,
  )
  if (spanTotal !== DAY_TICKS) mismatch.push(`phase spans total ${spanTotal}`)
  for (const p of CLOCK_PHASES) {
    if (phaseAtTick(p.startTick).id !== p.id) mismatch.push(`phase start ${p.id}`)
    const span = phaseSpanOf(p.id)
    if (span.spanTicks <= 0 || span.endTick < 0 || span.endTick > DAY_TICKS) {
      mismatch.push(`phase span ${p.id}`)
    }
  }

  const table = dawnDuskTable()
  if (table.length !== PROVINCES.length) mismatch.push(`dawnDuskTable ${table.length}`)
  for (const row of table) {
    if (localClockOf(row.dawnTick, row.id).inDay !== CLOCK_PHASES[0].startTick) {
      mismatch.push(`dawnTick ${row.id}`)
    }
    if (localClockOf(row.duskTick, row.id).inDay !== CLOCK_PHASES[2].startTick) {
      mismatch.push(`duskTick ${row.id}`)
    }
    if (row.dawnClock !== '04:48') mismatch.push(`dawnClock ${row.id}`)
  }

  const rand = auditRng(0x51a7c10c)
  for (let k = 0; k < total; k++) {
    // 留够时差余量，保证 tick + offset 仍是安全整数。
    const tick = Math.floor(rand() * (Number.MAX_SAFE_INTEGER - 2000))
    const province = PROVINCES[Math.floor(rand() * PROVINCES.length)]
    const id = province.id

    const c = localClockOf(tick, id)
    if (!c.valid || c.day !== Math.floor(tick / DAY_TICKS)) {
      mismatch.push(`sample ${k}: day/valid`)
    }
    if (!(c.inDay >= 0 && c.inDay < DAY_TICKS &&
          c.localHour >= 0 && c.localHour < 24)) {
      mismatch.push(`sample ${k}: bounds`)
    }
    if (localClockOf(globalTickOfLocal(id, c.inDay), id).inDay !== c.inDay) {
      mismatch.push(`sample ${k}: offset roundtrip`)
    }

    const reading = clockPhaseAt(tick, id)
    if (reading.phase.id !== phaseAtTick(c.inDay).id) {
      mismatch.push(`sample ${k}: phase mismatch`)
    }
    const prog = phaseProgressInDay(c.inDay)
    if (!(prog.progress >= 0 && prog.progress <= 1 && prog.remainS >= 0) ||
        prog.phase.id !== reading.phase.id) {
      mismatch.push(`sample ${k}: progress`)
    }
    const text = clockStatusText(tick, id)
    if (!text.includes(province.name) || !text.includes(reading.phase.name)) {
      mismatch.push(`sample ${k}: status text`)
    }
    const cal = calendarOf(tick)
    if (cal.day !== localClockOf(tick, 'zhongzhou').day ||
        cal.season.id !== seasonAt(tick).id ||
        !cal.text.includes(cal.phase.name)) {
      mismatch.push(`sample ${k}: calendar`)
    }
    if (JSON.stringify(clockPhaseAt(tick, id)) !== JSON.stringify(reading) ||
        clockStatusText(tick, id) !== text) {
      mismatch.push(`sample ${k}: non-deterministic`)
    }
  }

  return { ok: mismatch.length === 0, samples: total, mismatch }
}
