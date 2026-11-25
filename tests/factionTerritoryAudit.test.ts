import { describe, it, expect } from 'vitest'
import {
  factionTerritoryAudit, type FactionAuditInput,
} from '../shared/world/factionTerritoryAudit'

describe('factionTerritoryAudit 九域势力不变量审计', () => {
  it('默认输入全绿，每行都有名字与结论', () => {
    const report = factionTerritoryAudit()
    expect(report.ok).toBe(true)
    expect(report.failures).toEqual([])
    expect(report.rows.length).toBeGreaterThanOrEqual(8)
    for (const row of report.rows) {
      expect(typeof row.name).toBe('string')
      expect(row.name.length).toBeGreaterThan(0)
      expect(row.ok).toBe(true)
    }
  })

  it('坏 tick 让所有依赖 tick 的行报红，不给假全绿', () => {
    for (const tick of [-1, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
      const input: FactionAuditInput = { tick, province: 'zhongzhou' }
      const report = factionTerritoryAudit(input)
      expect(report.ok).toBe(false)
      expect(report.failures.some((f) => f.includes('hold-bounded'))).toBe(true)
      expect(report.failures.some((f) => f.includes('bonus-integer'))).toBe(true)
      expect(report.failures.some((f) => f.includes('dispute-pairs'))).toBe(true)
      expect(report.failures.some((f) => f.includes('integration-align'))).toBe(true)
      expect(report.failures.some((f) => f.includes('view-safe'))).toBe(true)
    }
  })

  it('未知域（含原型键）让 hold / bonus 行报红', () => {
    for (const province of ['nope', 'toString', '']) {
      const report = factionTerritoryAudit({ tick: 946, province })
      expect(report.ok).toBe(false)
      expect(report.failures.some((f) => f.includes('hold-bounded'))).toBe(true)
      expect(report.failures.some((f) => f.includes('bonus-integer'))).toBe(true)
    }
  })

  it('确定性且无残留：重复审计逐字节一致', () => {
    expect(JSON.stringify(factionTerritoryAudit())).toBe(JSON.stringify(factionTerritoryAudit()))
    const a = factionTerritoryAudit()
    const b = factionTerritoryAudit()
    expect(b.rows.map((r) => r.ok)).toEqual(a.rows.map((r) => r.ok))
    expect(b.failures).toEqual(a.failures)
  })
})
