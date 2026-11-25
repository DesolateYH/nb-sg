import { describe, it, expect } from 'vitest'
import {
  statusApplyAudit, type StatusApplyAuditInput,
} from '../server/infrastructure/statusApplyAudit'

describe('statusApplyAudit 挂状态守门不变量审计', () => {
  it('默认输入全部通过，每行都有名字与结论', () => {
    const report = statusApplyAudit()
    expect(report.ok).toBe(true)
    expect(report.failures).toEqual([])
    expect(report.rows.length).toBeGreaterThanOrEqual(10)
    for (const row of report.rows) {
      expect(typeof row.name).toBe('string')
      expect(row.name.length).toBeGreaterThan(0)
      expect(row.ok).toBe(true)
    }
  })

  it('注入未知 id（含原型键）时「能挂上」的行报红，不给假的全绿', () => {
    const bad: StatusApplyAuditInput = { id: 'nope', duration: 5, mag: 3 }
    const report = statusApplyAudit(bad)
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => f.includes('valid-apply'))).toBe(true)
    expect(report.failures.some((f) => f.includes('added-net'))).toBe(true)
    const proto: StatusApplyAuditInput = { id: 'toString', duration: 5, mag: 3 }
    expect(statusApplyAudit(proto).failures.some((f) => f.includes('valid-apply'))).toBe(true)
  })

  it('注入坏时长时 valid-apply 与 classify-agrees 报红', () => {
    for (const duration of [0, -1, NaN, Infinity]) {
      const report = statusApplyAudit({ id: 'zhongdu', duration, mag: 3 })
      expect(report.ok).toBe(false)
      expect(report.failures.some((f) => f.includes('valid-apply'))).toBe(true)
      expect(report.failures.some((f) => f.includes('classify-agrees'))).toBe(true)
    }
  })

  it('确定性且无残留状态：重复审计报告逐字节一致', () => {
    expect(JSON.stringify(statusApplyAudit())).toBe(JSON.stringify(statusApplyAudit()))
    const a = statusApplyAudit()
    const b = statusApplyAudit()
    expect(b.rows.map((r) => r.ok)).toEqual(a.rows.map((r) => r.ok))
    expect(b.failures).toEqual(a.failures)
  })
})
