import { describe, it, expect } from 'vitest'
import {
  worldEventUpcoming, UPCOMING_MAX, UPCOMING_DEFAULT,
} from '../shared/world/worldEventUpcoming'
import { WORLD_EVENTS, activeWorldEvents } from '../shared/world/worldEvents'

describe('worldEventUpcoming 九域事件轮换时刻表', () => {
  it('默认返回 5 行，按距开窗秒数升序', () => {
    const rows = worldEventUpcoming(1234)
    expect(rows).toHaveLength(UPCOMING_DEFAULT)
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i].inS).toBeGreaterThanOrEqual(rows[i - 1].inS)
    }
  })

  it('limit 按整数截取并夹在 [0, 九域数]，0 返回空表', () => {
    expect(worldEventUpcoming(1234, 0)).toEqual([])
    expect(worldEventUpcoming(1234, 3)).toHaveLength(3)
    expect(worldEventUpcoming(1234, 999)).toHaveLength(Math.min(UPCOMING_MAX, WORLD_EVENTS.length))
    expect(worldEventUpcoming(1234, 2.9)).toHaveLength(2)
    expect(worldEventUpcoming(1234, -3)).toEqual([])
  })

  it('非有限 limit 退回默认行数，不产出 NaN 行', () => {
    expect(worldEventUpcoming(1234, Number.NaN)).toHaveLength(UPCOMING_DEFAULT)
    expect(worldEventUpcoming(1234, Number.POSITIVE_INFINITY)).toHaveLength(UPCOMING_DEFAULT)
  })

  it('正在窗口内的事件标为 open、inS 为 0，文案写「正在进行」', () => {
    let tick = -1
    for (let t = 0; t < 20000 && tick < 0; t += 20) {
      if (activeWorldEvents(t).length > 0) tick = t
    }
    expect(tick).toBeGreaterThanOrEqual(0)
    const live = activeWorldEvents(tick)[0]
    const row = worldEventUpcoming(tick, WORLD_EVENTS.length).find((r) => r.province === live.province)!
    expect(row.open).toBe(true)
    expect(row.inS).toBe(0)
    expect(row.text).toContain('正在进行')
  })

  it('未开窗的行 inS 为正整数秒，文案写「秒后开窗」', () => {
    for (const row of worldEventUpcoming(4321, WORLD_EVENTS.length)) {
      if (row.open) continue
      expect(row.inS).toBeGreaterThan(0)
      expect(Number.isInteger(Math.ceil(row.inS))).toBe(true)
      expect(row.text).toMatch(/\d+ 秒后开窗$/)
    }
  })

  it('每行都是九域事件表里的一条，id 不重复、域名来自九域名录', () => {
    const rows = worldEventUpcoming(777, WORLD_EVENTS.length)
    const ids = new Set(rows.map((r) => r.id))
    expect(ids.size).toBe(rows.length)
    for (const r of rows) {
      expect(WORLD_EVENTS.some((d) => d.id === r.id)).toBe(true)
      expect(r.provinceName.length).toBeGreaterThan(0)
      expect(r.provinceName).not.toBe('未知域')
    }
  })

  it('非有限 tick 返回空表', () => {
    expect(worldEventUpcoming(Number.NaN)).toEqual([])
    expect(worldEventUpcoming(Number.POSITIVE_INFINITY)).toEqual([])
  })
})
