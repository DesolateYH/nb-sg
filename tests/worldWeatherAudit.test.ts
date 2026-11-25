import { describe, it, expect } from 'vitest'
import {
  worldWeatherAudit, type WorldWeatherAuditInput,
} from '../shared/world/worldWeatherAudit'

describe('worldWeatherAudit 全域气候不变量审计', () => {
  it('默认输入全绿，每行都有名字与结论', () => {
    const report = worldWeatherAudit()
    expect(report.ok).toBe(true)
    expect(report.failures).toEqual([])
    expect(report.rows.length).toBeGreaterThanOrEqual(10)
    for (const row of report.rows) {
      expect(typeof row.name).toBe('string')
      expect(row.name.length).toBeGreaterThan(0)
      expect(row.ok).toBe(true)
    }
  })

  it('坏 tick（含超安全整数）让依赖 tick 的行报红，不给假的全绿', () => {
    for (const tick of [NaN, -1, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
      const report = worldWeatherAudit({ tick, province: 'donglai' })
      expect(report.ok).toBe(false)
      expect(report.failures.some((f) => f.includes('weather-bounds'))).toBe(true)
      expect(report.failures.some((f) => f.includes('season-sum'))).toBe(true)
      expect(report.failures.some((f) => f.includes('view-safe'))).toBe(true)
    }
  })

  it('未知域（含原型键）让 weather-bounds 报红', () => {
    for (const province of ['nope', 'toString', '']) {
      const input: WorldWeatherAuditInput = { tick: 946, province }
      const report = worldWeatherAudit(input)
      expect(report.ok).toBe(false)
      expect(report.failures.some((f) => f.includes('weather-bounds'))).toBe(true)
    }
  })

  it('确定性且无残留：重复审计逐字节一致', () => {
    expect(JSON.stringify(worldWeatherAudit())).toBe(JSON.stringify(worldWeatherAudit()))
    const a = worldWeatherAudit()
    const b = worldWeatherAudit()
    expect(b.rows.map((r) => r.ok)).toEqual(a.rows.map((r) => r.ok))
    expect(b.failures).toEqual(a.failures)
  })
})
