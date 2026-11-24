import { describe, it, expect } from 'vitest'
import { worldBoundsAudit, type AuditInput } from '../shared/world/worldBoundsAudit'
import { ALL_PROVINCES, PROVINCE_GRID, worldAt, provinceAt, localAt } from '../shared/world/worldBounds'

const realGrid = PROVINCE_GRID.map((r) => [...r])

describe('worldBoundsAudit 不变量审计', () => {
  it('真实常量下全绿，且每行都有名字与结论', () => {
    const report = worldBoundsAudit()
    expect(report.ok).toBe(true)
    expect(report.failures).toEqual([])
    expect(report.rows.length).toBeGreaterThanOrEqual(6)
    for (const row of report.rows) {
      expect(typeof row.name).toBe('string')
      expect(row.name.length).toBeGreaterThan(0)
      expect(row.ok).toBe(true)
    }
  })

  it('重复 id 的格栅被 unique-ids 抓出', () => {
    const bad: AuditInput = {
      scale: 3, provinceSize: 9600,
      grid: [['beimo', 'beimo', 'donglai'], ...realGrid.slice(1)],
    }
    const report = worldBoundsAudit(bad)
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => f.includes('unique-ids'))).toBe(true)
  })

  it('伪造的域 id 被 known-ids 抓出', () => {
    const bad: AuditInput = {
      scale: 3, provinceSize: 9600,
      grid: [['beimo', 'tianqiong', 'FAKE'], ...realGrid.slice(1)],
    }
    const report = worldBoundsAudit(bad)
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => f.includes('known-ids'))).toBe(true)
  })

  it('格栅与模块真实格索引不一致被 grid-consistency 抓出', () => {
    // falsifier: 换了位置的合法 id 曾骗过全部 8 行检查，报告全绿
    const bad: AuditInput = {
      scale: 3, provinceSize: 9600,
      grid: [
        ['nanjiang', 'tianqiong', 'donglai'],
        ['xichui', 'zhongzhou', 'donghai'],
        ['huoshan', 'youxu', 'beimo'],
      ],
    }
    const report = worldBoundsAudit(bad)
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => f.includes('grid-consistency'))).toBe(true)
  })

  it('错的 provinceSize 与总宽不符被 dimensions 抓出', () => {
    const bad: AuditInput = { scale: 3, provinceSize: 9601, grid: realGrid }
    const report = worldBoundsAudit(bad)
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => f.includes('dimensions'))).toBe(true)
  })

  it('确定性：重复审计报告逐字节一致', () => {
    expect(JSON.stringify(worldBoundsAudit())).toBe(JSON.stringify(worldBoundsAudit()))
  })

  it('全域往返不变量：每域确定性采样点都能回到原域与局部坐标', () => {
    for (const id of ALL_PROVINCES) {
      for (let i = 0; i < 5; i++) {
        const lx = (i * 1919 + 37) % 9600
        const ly = (i * 3571 + 101) % 9600
        const w = worldAt(id, lx, ly)!
        expect(provinceAt(w.x, w.y)).toBe(id)
        expect(localAt(w.x, w.y)).toEqual({ lx, ly })
      }
    }
  })
})
