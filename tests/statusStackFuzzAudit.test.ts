import { describe, it, expect } from 'vitest'
import {
  statusStackFuzzAudit, type FuzzAuditInput,
} from '../shared/statusStackFuzzAudit'

describe('statusStackFuzzAudit 叠层 fuzz 不变量审计', () => {
  it('默认输入全绿，每行都有名字与结论', () => {
    const report = statusStackFuzzAudit()
    expect(report.ok).toBe(true)
    expect(report.failures).toEqual([])
    expect(report.rows.length).toBeGreaterThanOrEqual(8)
    for (const row of report.rows) {
      expect(typeof row.name).toBe('string')
      expect(row.name.length).toBeGreaterThan(0)
      expect(row.ok).toBe(true)
    }
  })

  it('坏 seed / count 让参数行报红，不给假的全绿', () => {
    for (const seed of [NaN, Infinity, -1, 1.5]) {
      const input: FuzzAuditInput = { seed, count: 60 }
      const report = statusStackFuzzAudit(input)
      expect(report.ok).toBe(false)
      expect(report.failures.some((f) => f.includes('params-sane'))).toBe(true)
    }
    for (const count of [NaN, Infinity, -1, 1.5]) {
      const report = statusStackFuzzAudit({ seed: 7, count })
      expect(report.ok).toBe(false)
      expect(report.failures.some((f) => f.includes('params-sane'))).toBe(true)
    }
  })

  it('确定性且无残留：重复审计逐字节一致', () => {
    expect(JSON.stringify(statusStackFuzzAudit())).toBe(JSON.stringify(statusStackFuzzAudit()))
    const a = statusStackFuzzAudit()
    const b = statusStackFuzzAudit()
    expect(b.rows.map((r) => r.ok)).toEqual(a.rows.map((r) => r.ok))
    expect(b.failures).toEqual(a.failures)
  })
})
