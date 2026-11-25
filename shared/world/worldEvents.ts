/**
 * 九域跨域事件时刻表 —— 从 tick 现算「哪一域正在发生什么」，纯数据层。
 *
 * 旧的单图事件（shared/worldEvent.ts / eventBroadcast.ts）只回答「这一刻世界上
 * 有什么」；九域大世界还要回答「在哪一域」。这里给每一域排一张固定周期的
 * 事件表，时刻、剩余秒数、第几轮全部由 tick 派生，两端各算各的恒同值。
 * 不进协议、不进存档，也不新增事件 id 联合类型（id 是普通字符串）。
 *
 * ⚠ 事件名、周期、窗口全是 demo 自创（官方没有九域事件系统）。
 */
import { TICK_DT } from '../constants'
import { PROVINCES } from './borderSegments'

export type WorldEventKind = 'boss' | 'festival' | 'storm' | 'caravan'

export interface WorldEventDef {
  id: string
  kind: WorldEventKind
  /** 域键，取自 PROVINCES */
  province: string
  name: string
  /** 一个周期多少游戏内秒 */
  periodS: number
  /** 事件持续多少秒 */
  windowS: number
  /** 周期内的起点偏移，避免九域同时开事件刷屏 */
  offsetS: number
}

const KINDS: readonly WorldEventKind[] = ['caravan', 'storm', 'festival', 'boss']
const NAMES: Record<WorldEventKind, string> = {
  boss: '世界首领现世',
  festival: '域内庆典',
  storm: '风暴锋面过境',
  caravan: '商队过境',
}

/** 九域各一张表：周期 360~600 秒错开，窗口 60~90 秒，偏移逐域递增 */
export const WORLD_EVENTS: readonly WorldEventDef[] = PROVINCES.map((p, i) => {
  const kind = KINDS[i % KINDS.length]
  return {
    id: `we-${p.key}-${kind}`,
    kind,
    province: p.key,
    name: `${p.name}${NAMES[kind]}`,
    periodS: 360 + (i % 5) * 60,
    windowS: 60 + (i % 4) * 10,
    offsetS: i * 37,
  }
})

const BY_ID = new Map(WORLD_EVENTS.map((e) => [e.id, e]))

/** 按 id 查事件表；非字符串 / 原型链键 / 未知 id 返回 null */
export function worldEventById(id: unknown): WorldEventDef | null {
  if (typeof id !== 'string') return null
  return BY_ID.get(id) ?? null
}

/** 一场正在进行的事件窗口（纯读数） */
export interface WorldEventWindow {
  id: string
  province: string
  kind: WorldEventKind
  name: string
  /** 第几轮（非负整数，可拼进 id 不产生双负号） */
  index: number
  /** 这一轮已经过了多少秒 */
  elapsedS: number
  /** 还剩多少秒 */
  remainS: number
}

/** 把任意 tick 折回非负秒：负 tick / 极大有限值也不产生负轮次或死循环 */
function cycleSeconds(tick: number): number {
  const CYCLE = 1e7
  const raw = tick * TICK_DT
  if (!Number.isFinite(raw)) return 0
  return ((raw % CYCLE) + CYCLE) % CYCLE
}

/** 某域在 tick 时刻是否处在事件窗口内；不在返回 null */
export function worldEventAt(tick: number, def: WorldEventDef): WorldEventWindow | null {
  if (!def || typeof def !== 'object') return null
  const t = cycleSeconds(tick)
  // 事件表虽是内部数据，但调用方可能传入被改坏的副本：周期太小会让轮次溢出
  // 安全整数，域键/种类/id 里的换行会污染日志与广播。这里一律收窄到自有格式。
  const period = Number.isFinite(def.periodS) && def.periodS >= 1
    ? Math.min(def.periodS, 1e7) : 360
  const window = Number.isFinite(def.windowS) && def.windowS >= 1
    ? Math.min(def.windowS, period) : 60
  const offset = Number.isFinite(def.offsetS) ? ((def.offsetS % period) + period) % period : 0
  const phase = ((t - offset) % period + period) % period
  if (phase >= window) return null
  const rawIndex = Math.floor((t - offset) / period)
  const index = Number.isSafeInteger(rawIndex) && rawIndex >= 0 ? rawIndex : 0
  const province = typeof def.province === 'string' && /^r[0-2]c[0-2]$/.test(def.province)
    ? def.province : WORLD_EVENTS[0].province
  const kind = (KINDS as readonly string[]).includes(def.kind) ? def.kind : WORLD_EVENTS[0].kind
  const name = typeof def.name === 'string' && def.name.length > 0
    ? def.name : `${province}${NAMES[kind]}`
  return {
    id: `we-${province}-${kind}-${index}`,
    province,
    kind,
    name,
    index,
    elapsedS: phase,
    remainS: window - phase,
  }
}

/** 当前正在发生的跨域事件，按 WORLD_EVENTS 声明顺序（行优先九域） */
export function activeWorldEvents(tick: number): WorldEventWindow[] {
  const out: WorldEventWindow[] = []
  for (const def of WORLD_EVENTS) {
    const w = worldEventAt(tick, def)
    if (w) out.push(w)
  }
  return out
}

/** 某域此刻的事件；域键不在九域名录里返回 null */
export function worldEventInProvince(tick: number, province: unknown): WorldEventWindow | null {
  if (typeof province !== 'string') return null
  const def = WORLD_EVENTS.find((e) => e.province === province)
  return def ? worldEventAt(tick, def) : null
}

/** 全域覆盖率：每个域一行窗口（或 null），active 与 activeWorldEvents 同源 */
export interface WorldEventCoverage {
  /** 域键 → 当前窗口，未开窗为 null */
  byProvince: Record<string, WorldEventWindow | null>
  active: number
  total: number
  text: string
}

export function worldEventCoverage(tick: number): WorldEventCoverage {
  const byProvince: Record<string, WorldEventWindow | null> = {}
  let active = 0
  for (const def of WORLD_EVENTS) {
    const w = worldEventAt(tick, def)
    byProvince[def.province] = w
    if (w) active++
  }
  return {
    byProvince,
    active,
    total: WORLD_EVENTS.length,
    text: `九域事件 ${active}/${WORLD_EVENTS.length} 处正在进行`,
  }
}

/** 距这张表下一次开窗还有多少游戏内秒；正在窗口内时为 0 */
export function worldEventNextAt(tick: number, def: WorldEventDef): { inS: number; id: string } {
  const id = def && typeof def.id === 'string' ? def.id : ''
  if (!def || typeof def !== 'object') return { inS: 0, id }
  const period = Number.isFinite(def.periodS) && def.periodS >= 1
    ? Math.min(def.periodS, 1e7) : 360
  const window = Number.isFinite(def.windowS) && def.windowS >= 1
    ? Math.min(def.windowS, period) : 60
  const t = cycleSeconds(tick)
  const offset = Number.isFinite(def.offsetS) ? ((def.offsetS % period) + period) % period : 0
  const phase = ((t - offset) % period + period) % period
  return { inS: phase < window ? 0 : period - phase, id }
}

/** 一行事件播报；域名取自九域名录，坏读数不产出 NaN 文案 */
export function worldEventLine(w: WorldEventWindow | null | undefined): string {
  if (!w || typeof w !== 'object') return ''
  const remain = Number.isFinite(w.remainS) ? Math.max(0, Math.round(w.remainS)) : 0
  const name = typeof w.name === 'string' && w.name.length > 0 ? w.name : '未知事件'
  const province = PROVINCES.find((p) => p.key === w.province)?.name ?? '未知域'
  return `⚔ ${name} · ${province}域 · 剩 ${remain} 秒`
}

/**
 * 只在开窗那一 tick 出一行：当前有窗口、上一 tick 没有或换了轮次。
 * 顺序按 WORLD_EVENTS（行优先九域），坏 tick 返回空数组。
 */
export function worldEventBroadcastLines(tick: number): string[] {
  if (!Number.isFinite(tick)) return []
  const lines: string[] = []
  for (const def of WORLD_EVENTS) {
    const now = worldEventAt(tick, def)
    if (!now) continue
    const prev = worldEventAt(tick - 1, def)
    if (prev && prev.index === now.index) continue
    const line = worldEventLine(now)
    if (line) lines.push(line)
  }
  return lines
}

/** 跨域事件审计结果，供启动自检与 falsifier 复用 */
export interface WorldEventsAudit {
  defs: number
  uniqueIds: number
  uniqueProvinces: number
  provincesKnown: boolean
  kindsValid: boolean
  periodsValid: boolean
  windowsWithinPeriod: boolean
  deterministic: boolean
  badTickSafe: boolean
  ok: boolean
}

/** 结构不变量审计：九域表、周期窗口、坏 tick 安全、同 tick 派生一致 */
export function auditWorldEvents(): WorldEventsAudit {
  const keys = new Set(PROVINCES.map((p) => p.key))
  const provincesKnown = WORLD_EVENTS.every((e) => keys.has(e.province))
  const kindsValid = WORLD_EVENTS.every((e) => (KINDS as readonly string[]).includes(e.kind))
  const periodsValid = WORLD_EVENTS.every((e) => Number.isFinite(e.periodS) && e.periodS >= 1)
  const windowsWithinPeriod = WORLD_EVENTS.every((e) => Number.isFinite(e.windowS)
    && e.windowS >= 1 && e.windowS <= e.periodS)
  const deterministic = [0, 20, 4000].every((t) =>
    JSON.stringify(activeWorldEvents(t)) === JSON.stringify(activeWorldEvents(t))
    && JSON.stringify(worldEventBroadcastLines(t)) === JSON.stringify(worldEventBroadcastLines(t))
    && JSON.stringify(worldEventCoverage(t)) === JSON.stringify(worldEventCoverage(t)))
  const badTickSafe = [NaN, Infinity, -Infinity, -1, -1e308, 1e308].every((t) =>
    WORLD_EVENTS.every((def) => {
      const w = worldEventAt(t, def)
      return !w || (Number.isSafeInteger(w.index) && Number.isFinite(w.remainS))
    }))
  const defs = WORLD_EVENTS.length
  const uniqueIds = new Set(WORLD_EVENTS.map((e) => e.id)).size
  const uniqueProvinces = new Set(WORLD_EVENTS.map((e) => e.province)).size
  return {
    defs,
    uniqueIds,
    uniqueProvinces,
    provincesKnown,
    kindsValid,
    periodsValid,
    windowsWithinPeriod,
    deterministic,
    badTickSafe,
    ok: defs === 9 && uniqueIds === defs && uniqueProvinces === defs && provincesKnown
      && kindsValid && periodsValid && windowsWithinPeriod && deterministic && badTickSafe,
  }
}
