import { describe, it, expect } from 'vitest'
import {
  mountainRangesAudit, type MountainAuditInput,
} from '../shared/world/mountainRangesAudit'
import {
  ALL_PROVINCES, PROVINCE_SIZE, provinceCell,
} from '../shared/world/worldBounds'
import { mountainRangeOf, type MountainRange } from '../shared/world/mountainRanges'

function realRanges(): MountainRange[] {
  return ALL_PROVINCES.map((id) => mountainRangeOf(id)!)
}

function withMutation(fn: (r: MountainRange) => void): MountainAuditInput {
  const ranges = realRanges().map((r) => ({ ...r }))
  fn(ranges[0])
  return { ranges }
}

describe('mountainRangesAudit 山脉不变量审计', () => {
  it('真实数据下全绿，且每行都有名字与结论', () => {
    const report = mountainRangesAudit()
    expect(report.ok).toBe(true)
    expect(report.failures).toEqual([])
    expect(report.rows.length).toBeGreaterThanOrEqual(8)
    for (const row of report.rows) {
      expect(typeof row.name).toBe('string')
      expect(row.name.length).toBeGreaterThan(0)
      expect(row.ok).toBe(true)
    }
  })

  it('缺失域 / 重复 id 被 nine-ranges 抓出', () => {
    const missing: MountainAuditInput = { ranges: realRanges().slice(1) }
    expect(mountainRangesAudit(missing).failures.some((f) => f.includes('nine-ranges'))).toBe(true)
    const dup = withMutation((r) => { (r as any).id = ALL_PROVINCES[1] })
    expect(mountainRangesAudit(dup).failures.some((f) => f.includes('nine-ranges'))).toBe(true)
  })

  it('空名与重名被 unique-names 抓出', () => {
    const blank = withMutation((r) => { (r as any).name = '' })
    expect(mountainRangesAudit(blank).failures.some((f) => f.includes('unique-names'))).toBe(true)
    const same = withMutation((r) => { (r as any).name = mountainRangeOf(ALL_PROVINCES[1])!.name })
    expect(mountainRangesAudit(same).failures.some((f) => f.includes('unique-names'))).toBe(true)
  })

  it('脊点越界 / 非有限海拔被 ridge-shape 抓出', () => {
    const outside = withMutation((r) => {
      (r as any).ridge = [{ x: PROVINCE_SIZE + 1, y: 100, altitude: 10 }, ...r.ridge.slice(1)]
    })
    expect(mountainRangesAudit(outside).failures.some((f) => f.includes('ridge-shape'))).toBe(true)
    const nan = withMutation((r) => {
      (r as any).ridge = [{ x: NaN, y: r.ridge[0].y, altitude: r.ridge[0].altitude }, ...r.ridge.slice(1)]
    })
    expect(mountainRangesAudit(nan).failures.some((f) => f.includes('ridge-shape'))).toBe(true)
  })

  it('山口脱离脊线被 passes-anchored 抓出', () => {
    const off = withMutation((r) => {
      (r as any).passes = r.passes.map((p, i) => i === 0 ? { ...p, x: p.x + 900, y: p.y + 900 } : p)
    })
    const report = mountainRangesAudit(off)
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => f.includes('passes-anchored'))).toBe(true)
  })

  it('雪线不随纬度递增被 snow-by-row 抓出', () => {
    const flat = withMutation((r) => { (r as any).snowLine = 1 })
    expect(mountainRangesAudit(flat).failures.some((f) => f.includes('snow-by-row'))).toBe(true)
  })

  it('高点不在脊线中段被 peak-mid 抓出', () => {
    const flat = withMutation((r) => {
      const mid = Math.floor(r.ridge.length / 2);
      (r as any).ridge = r.ridge.map((p, i) => i === mid ? { ...p, altitude: 0 } : p)
    })
    expect(mountainRangesAudit(flat).failures.some((f) => f.includes('peak-mid'))).toBe(true)
  })

  it('有限性守门真实生效：坏坐标与原型键查不到山脉', () => {
    const report = mountainRangesAudit()
    const finite = report.rows.find((r) => r.name === 'finite-guards')
    expect(finite).toBeDefined()
    expect(finite!.ok).toBe(true)
    expect(provinceCell(ALL_PROVINCES[0])).not.toBeNull()
  })

  it('确定性：重复审计报告逐字节一致，不残留状态', () => {
    expect(JSON.stringify(mountainRangesAudit())).toBe(JSON.stringify(mountainRangesAudit()))
    const a = mountainRangesAudit()
    const b = mountainRangesAudit()
    expect(b.rows.map((r) => r.ok)).toEqual(a.rows.map((r) => r.ok))
  })
})
