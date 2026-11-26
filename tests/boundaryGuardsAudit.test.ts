import { describe, it, expect } from 'vitest'
import {
  boundaryGuardsAudit, type BoundaryAuditInput,
} from '../shared/world/boundaryGuardsAudit'

describe('boundaryGuardsAudit 全域守门不变量审计', () => {
  it('默认输入全绿，每行都有名字与结论', () => {
    const report = boundaryGuardsAudit()
    expect(report.ok).toBe(true)
    expect(report.failures).toEqual([])
    expect(report.rows.length).toBeGreaterThanOrEqual(8)
    for (const row of report.rows) {
      expect(typeof row.name).toBe('string')
      expect(row.name.length).toBeGreaterThan(0)
      expect(row.ok).toBe(true)
    }
  })

  it('坏坐标让 point / weather / view 行报红', () => {
    for (const x of [NaN, Infinity, -1, 1e308]) {
      const input: BoundaryAuditInput = { x, y: 4800, tick: 946, id: 'zhongzhou' }
      const report = boundaryGuardsAudit(input)
      expect(report.ok).toBe(false)
      expect(report.failures.some((f) => f.includes('point-guard'))).toBe(true)
      expect(report.failures.some((f) => f.includes('weather-guard'))).toBe(true)
      expect(report.failures.some((f) => f.includes('view-safe'))).toBe(true)
    }
  })

  it('坏 tick / 未知域让对应行报红', () => {
    const badTick = boundaryGuardsAudit({ x: 4800, y: 4800, tick: NaN, id: 'zhongzhou' })
    expect(badTick.failures.some((f) => f.includes('weather-guard'))).toBe(true)
    const badId = boundaryGuardsAudit({ x: 4800, y: 4800, tick: 946, id: 'toString' })
    expect(badId.ok).toBe(false)
    expect(badId.failures.some((f) => f.includes('local-guard'))).toBe(true)
  })

  it('确定性且无残留：重复审计逐字节一致', () => {
    expect(JSON.stringify(boundaryGuardsAudit())).toBe(JSON.stringify(boundaryGuardsAudit()))
    const a = boundaryGuardsAudit()
    const b = boundaryGuardsAudit()
    expect(b.rows.map((r) => r.ok)).toEqual(a.rows.map((r) => r.ok))
    expect(b.failures).toEqual(a.failures)
  })
})
