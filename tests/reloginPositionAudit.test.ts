import { describe, it, expect } from 'vitest'
import {
  reloginPositionAudit, type ReloginAuditInput,
} from '../server/infrastructure/reloginPositionAudit'

describe('reloginPositionAudit 重登落点不变量审计', () => {
  it('默认输入全绿，每行都有名字与结论', () => {
    const report = reloginPositionAudit()
    expect(report.ok).toBe(true)
    expect(report.failures).toEqual([])
    expect(report.rows.length).toBeGreaterThanOrEqual(8)
    for (const row of report.rows) {
      expect(typeof row.name).toBe('string')
      expect(row.name.length).toBeGreaterThan(0)
      expect(row.ok).toBe(true)
    }
  })

  it('坏候选让 valid-candidate 报红，不给假的全绿', () => {
    for (const candidate of [null, undefined, 'x', 42, { x: NaN, y: 1 }, { x: 9601, y: 1 },
      Object.create({ x: 1, y: 2 })]) {
      const input: ReloginAuditInput = {
        candidate, spawn: { x: 4800, y: 4800 }, map: { width: 9600, height: 9600 },
      }
      const report = reloginPositionAudit(input)
      expect(report.ok).toBe(false)
      expect(report.failures.some((f) => f.includes('valid-candidate'))).toBe(true)
    }
  })

  it('坏出生点或坏地图尺寸让 valid-candidate 报红', () => {
    const badSpawn = reloginPositionAudit({
      candidate: { x: 1234, y: 2345 }, spawn: { x: NaN, y: 1 },
      map: { width: 9600, height: 9600 },
    })
    expect(badSpawn.failures.some((f) => f.includes('valid-candidate'))).toBe(true)
    const badMap = reloginPositionAudit({
      candidate: { x: 1234, y: 2345 }, spawn: { x: 4800, y: 4800 },
      map: { width: NaN, height: 9600 },
    })
    expect(badMap.failures.some((f) => f.includes('valid-candidate'))).toBe(true)
  })

  it('确定性且无残留：重复审计逐字节一致', () => {
    expect(JSON.stringify(reloginPositionAudit())).toBe(JSON.stringify(reloginPositionAudit()))
    const a = reloginPositionAudit()
    const b = reloginPositionAudit()
    expect(b.rows.map((r) => r.ok)).toEqual(a.rows.map((r) => r.ok))
    expect(b.failures).toEqual(a.failures)
  })
})
