import { describe, it, expect } from 'vitest'
import { clockAudit } from '../server/infrastructure/clockAudit'

describe('clockAudit 时钟守门不变量审计', () => {
  it('默认配置下全部检查通过，且每行都有名字与结论', () => {
    const report = clockAudit()
    expect(report.ok).toBe(true)
    expect(report.failures).toEqual([])
    expect(report.rows.length).toBeGreaterThanOrEqual(10)
    for (const row of report.rows) {
      expect(typeof row.name).toBe('string')
      expect(row.name.length).toBeGreaterThan(0)
      expect(row.ok).toBe(true)
    }
  })

  it('过小阈值（采样抖动量级）被 threshold-sane 与 jitter-not-jump 抓出', () => {
    const report = clockAudit(1)
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => f.includes('threshold-sane'))).toBe(true)
    expect(report.failures.some((f) => f.includes('jitter-not-jump'))).toBe(true)
  })

  it('19.5 秒阈值被「未识别跳变」行为行抓出，不靠公式留情', () => {
    const report = clockAudit(19_500)
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => f.includes('watch-survives-undetected-jump'))).toBe(true)
  })

  it('恰好等于阈值的跳变必须也算漏判：18 秒阈值被存活行抓出', () => {
    const report = clockAudit(18_000)
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => f.includes('watch-survives-undetected-jump'))).toBe(true)
  })

  it('25 秒阈值同时被小跳变检测与存活行抓出', () => {
    const report = clockAudit(25_000)
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => f.includes('small-jump-detected'))).toBe(true)
    expect(report.failures.some((f) => f.includes('watch-survives-small-jump'))).toBe(true)
    expect(report.failures.some((f) => f.includes('watch-survives-undetected-jump'))).toBe(true)
  })

  it('阈值过大时大跳变行为行也报红', () => {
    const report = clockAudit(60_000)
    expect(report.failures.some((f) => f.includes('forward-detected'))).toBe(true)
    expect(report.failures.some((f) => f.includes('watch-survives-jump'))).toBe(true)
  })

  it('阈值 NaN 被 threshold-sane 抓出，不给假的全绿', () => {
    const report = clockAudit(NaN)
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => f.includes('threshold-sane'))).toBe(true)
  })

  it('确定性：重复审计报告逐字节一致', () => {
    expect(JSON.stringify(clockAudit())).toBe(JSON.stringify(clockAudit()))
  })

  it('审计不残留状态：连续两次结果一致', () => {
    const a = clockAudit()
    const b = clockAudit()
    expect(b.failures).toEqual(a.failures)
    expect(b.rows.map((r) => r.ok)).toEqual(a.rows.map((r) => r.ok))
  })
})
