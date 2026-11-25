import { describe, it, expect } from 'vitest'
import { PROVINCES } from '../shared/world/borderSegments'
import {
  WORLD_EVENTS, worldEventById, worldEventAt, activeWorldEvents,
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
