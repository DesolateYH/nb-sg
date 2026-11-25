import { describe, it, expect } from 'vitest'
import { PROVINCES } from '../shared/world/borderSegments'
import {
  WORLD_EVENTS, worldEventById, worldEventAt, activeWorldEvents,
  worldEventInProvince, worldEventCoverage, worldEventNextAt,
  worldEventLine, worldEventBroadcastLines, auditWorldEvents,
} from '../shared/world/worldEvents'

describe('WORLD_EVENTS 九域事件表', () => {
  it('九域各一张表，id/域名唯一，全部引用既有域键', () => {
    expect(WORLD_EVENTS).toHaveLength(9)
    expect(new Set(WORLD_EVENTS.map((e) => e.id)).size).toBe(9)
    expect(new Set(WORLD_EVENTS.map((e) => e.province)).size).toBe(9)
    const keys = new Set(PROVINCES.map((p) => p.key))
    expect(WORLD_EVENTS.every((e) => keys.has(e.province))).toBe(true)
    expect(WORLD_EVENTS.every((e) => e.windowS > 0 && e.windowS <= e.periodS)).toBe(true)
  })

  it('按 id 查表守门：原型链键 / 非字符串 / 未知 id 返回 null', () => {
    expect(worldEventById(WORLD_EVENTS[0].id)).toBe(WORLD_EVENTS[0])
    expect(worldEventById('toString')).toBeNull()
    expect(worldEventById('constructor')).toBeNull()
    expect(worldEventById(42)).toBeNull()
  })

  it('事件窗口按 tick 现算，窗口外为空、窗口内给出剩余秒数', () => {
    const def = WORLD_EVENTS[0]
    const on = worldEventAt(20, def)!
    expect(on.province).toBe(def.province)
    expect(on.remainS).toBeGreaterThan(0)
    expect(on.elapsedS).toBeGreaterThanOrEqual(0)
    expect(on.id).toMatch(/^we-r\d+c\d-(caravan|storm|festival|boss)-\d+$/)
    expect(worldEventAt(4000, def)).toBeNull()
  })

  it('当前事件列表与同一 tick 的重复调用一致', () => {
    const a = activeWorldEvents(20)
    expect(a.length).toBeGreaterThan(0)
    expect(new Set(a.map((e) => e.id)).size).toBe(a.length)
    expect(activeWorldEvents(20)).toEqual(a)
    expect(activeWorldEvents(4000).every((e) => WORLD_EVENTS.some((d) => d.id.startsWith(e.id.replace(/-\d+$/, ''))))).toBe(true)
  })
})

describe('worldEvents 畸形事件表与极值守门', () => {
  it('外部塞进来的坏 id / 域键 / 种类不会泄漏到输出 id', () => {
    const evil = { ...WORLD_EVENTS[0], id: 'weevil\n[ADMIN]', province: '???', kind: 'nope' as never }
    const w = worldEventAt(20, evil)!
    expect(w.id).toMatch(/^we-r\d+c\d-(caravan|storm|festival|boss)-\d+$/)
    expect(w.id).not.toContain('\n')
    expect(w.province).toBe(WORLD_EVENTS[0].province)
  })

  it('极小周期不会把轮次算出安全整数之外', () => {
    const tiny = { ...WORLD_EVENTS[0], periodS: 1e-308, windowS: 1e-308, offsetS: Infinity }
    const w = worldEventAt(20, tiny)!
    expect(Number.isSafeInteger(w.index)).toBe(true)
    expect(Number.isFinite(w.remainS)).toBe(true)
    expect(w.id).toMatch(/-\d+$/)
  })

  it('坏 tick 与非对象事件表退化成合法窗口或 null，不抛', () => {
    for (const tick of [NaN, Infinity, -Infinity, -1, -1e308, 1e308]) {
      const w = worldEventAt(tick, WORLD_EVENTS[0])
      if (w) expect(Number.isSafeInteger(w.index)).toBe(true)
    }
    expect(worldEventAt(20, null as never)).toBeNull()
    expect(worldEventAt(20, 42 as never)).toBeNull()
  })
})

describe('worldEvents 与九域名录集成', () => {
  it('按域查事件只认既有域键，坏键与未知域返回 null', () => {
    const def = WORLD_EVENTS[0]
    expect(worldEventInProvince(20, def.province)?.id).toBe(worldEventAt(20, def)!.id)
    for (const bad of ['toString', 'nope', 42, null]) {
      expect(worldEventInProvince(20, bad as never)).toBeNull()
    }
  })

  it('覆盖率报告逐域给出窗口，active 与列表同源', () => {
    const c = worldEventCoverage(20)
    expect(Object.keys(c.byProvince)).toHaveLength(PROVINCES.length)
    expect(c.total).toBe(PROVINCES.length)
    expect(c.active).toBe(activeWorldEvents(20).length)
    expect(c.text).toContain(`${c.active}`)
    expect(worldEventCoverage(20)).toEqual(c)
  })

  it('下一次开窗时刻从周期现算，窗口内为 0，坏输入不产出 NaN', () => {
    const def = WORLD_EVENTS[0]
    expect(worldEventNextAt(20, def).inS).toBe(0)
    const later = worldEventNextAt(4000, def)
    expect(later.inS).toBeGreaterThan(0)
    expect(later.inS).toBeLessThanOrEqual(def.periodS)
    expect(later.id).toBe(def.id)
    expect(Number.isFinite(worldEventNextAt(NaN, def).inS)).toBe(true)
    expect(worldEventNextAt(20, null as never).inS).toBe(0)
  })
})

describe('worldEvents 呈现与广播文案', () => {
  it('事件一行含域名与剩余秒，坏窗口不产出 NaN', () => {
    const w = worldEventAt(20, WORLD_EVENTS[0])!
    const line = worldEventLine(w)
    expect(line).toContain(w.name)
    expect(line).toContain('北漠')
    expect(line).toContain(Math.round(w.remainS).toString())
    expect(worldEventLine(null as never)).toBe('')
    expect(worldEventLine({ ...w, remainS: NaN })).not.toMatch(/NaN/)
  })

  it('广播只在开窗那一 tick 出一行，窗口中部安静', () => {
    const start = worldEventBroadcastLines(0)
    expect(start.length).toBeGreaterThan(0)
    expect(start.every((l) => l.includes('域'))).toBe(true)
    expect(worldEventBroadcastLines(1)).toEqual([])
    expect(worldEventBroadcastLines(NaN)).toEqual([])
    expect(worldEventBroadcastLines(0)).toEqual(start)
  })
})

describe('auditWorldEvents 跨域事件审计', () => {
  it('九域表结构与时刻计算全部自洽', () => {
    const a = auditWorldEvents()
    expect(a.defs).toBe(9)
    expect(a.uniqueIds).toBe(9)
    expect(a.uniqueProvinces).toBe(9)
    expect(a.provincesKnown).toBe(true)
    expect(a.kindsValid).toBe(true)
    expect(a.periodsValid).toBe(true)
    expect(a.windowsWithinPeriod).toBe(true)
    expect(a.deterministic).toBe(true)
    expect(a.badTickSafe).toBe(true)
    expect(a.ok).toBe(true)
  })

  it('审计确定：重复调用逐字段一致', () => {
    expect(auditWorldEvents()).toEqual(auditWorldEvents())
  })
})
