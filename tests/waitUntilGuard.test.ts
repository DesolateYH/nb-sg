import { describe, it, expect } from 'vitest'
import { safeIntervalMs, DEFAULT_INTERVAL_MS, MIN_INTERVAL_MS } from '../scripts/lib/waitUntilGuard.mjs'

describe('waitUntil interval 守门（边界 / 极值）', () => {
  it('合法间隔原样保留', () => {
    expect(safeIntervalMs(200)).toBe(200)
    expect(safeIntervalMs(50)).toBe(50)
    expect(safeIntervalMs(1)).toBe(1)
    expect(safeIntervalMs(1e308)).toBe(1e308)
  })

  it('非正 / 非有限 / 过小 / 非数字统一退化为默认 200ms', () => {
    for (const v of [0, -0, -1, -Infinity, Infinity, NaN, Number.MIN_VALUE, 0.5, null, undefined, '200', {}, true]) {
      expect(safeIntervalMs(v), `bad interval ${String(v)}`).toBe(DEFAULT_INTERVAL_MS)
    }
  })

  it('自定义 fallback 合法时生效，非法时回落到 200', () => {
    expect(safeIntervalMs(0, 25)).toBe(25)
    expect(safeIntervalMs(0, 0)).toBe(200)
    expect(safeIntervalMs(0, NaN)).toBe(200)
    expect(safeIntervalMs(0, Infinity)).toBe(200)
  })

  it('常量自洽：默认值本身必然是合法步长', () => {
    expect(DEFAULT_INTERVAL_MS).toBeGreaterThanOrEqual(MIN_INTERVAL_MS)
    expect(safeIntervalMs(DEFAULT_INTERVAL_MS)).toBe(DEFAULT_INTERVAL_MS)
  })
})
