import { describe, it, expect } from 'vitest'
import { pavingAudit } from '../client/ui/pavingAudit'

describe('pavingAudit 石铺不变量审计', () => {
  it('默认输入全绿，每行都有名字与结论', () => {
    const report = pavingAudit()
    expect(report.ok).toBe(true)
    expect(report.failures).toEqual([])
    expect(report.rows.length).toBeGreaterThanOrEqual(8)
    for (const row of report.rows) {
      expect(typeof row.name).toBe('string')
      expect(row.name.length).toBeGreaterThan(0)
      expect(row.ok).toBe(true)
    }
  })

  it('注入坏步数 / 坏中心让轮廓与呈现行报红', () => {
    for (const steps of [0, 2, NaN, Infinity, 361]) {
      const report = pavingAudit({ steps, cx: 4800, cy: 4800, stoneCount: 20, seed: 7 })
      expect(report.ok).toBe(false)
      expect(report.failures.some((f) => f.includes('outline-shape'))).toBe(true)
      expect(report.failures.some((f) => f.includes('view-safe'))).toBe(true)
    }
    const bad = pavingAudit({ steps: 40, cx: NaN, cy: 4800, stoneCount: 20, seed: 7 })
    expect(bad.failures.some((f) => f.includes('outline-shape'))).toBe(true)
  })

  it('注入坏撒点数量让 scatter 与呈现行报红', () => {
    for (const stoneCount of [-1, NaN, Infinity, 1001]) {
      const report = pavingAudit({ steps: 40, cx: 4800, cy: 4800, stoneCount, seed: 7 })
      expect(report.ok).toBe(false)
      expect(report.failures.some((f) => f.includes('scatter-seed'))).toBe(true)
    }
  })

  it('确定性且无残留：重复审计逐字节一致', () => {
    expect(JSON.stringify(pavingAudit())).toBe(JSON.stringify(pavingAudit()))
    const a = pavingAudit()
    const b = pavingAudit()
    expect(b.rows.map((r) => r.ok)).toEqual(a.rows.map((r) => r.ok))
    expect(b.failures).toEqual(a.failures)
  })
})
