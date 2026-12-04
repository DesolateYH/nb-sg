import { describe, it, expect } from 'vitest'
import { hudReadPair } from '../client/ui/hudReadPair'

describe('hudReadPair 超大当前值只输出数字与单位，不带 Infinity / NaN', () => {
  it('1e308 / 1 不输出 Infinity 或 NaN，两侧都是缩写读数', () => {
    const s = hudReadPair(1e308, 1)
    expect(s).not.toMatch(/Infinity|NaN/)
    expect(s).toMatch(/^[0-9]+(\.[0-9])?亿 \/ 1$/)
  })

  it('坏读数仍整条返回空串（守门不受影响）', () => {
    expect(hudReadPair(Number.NaN, 1)).toBe('')
    expect(hudReadPair(1, -1)).toBe('')
  })

  it('正常读数格式不变：45 / 90、1.2万 / 2万', () => {
    expect(hudReadPair(45, 90)).toBe('45 / 90')
    expect(hudReadPair(12345, 20000)).toBe('1.2万 / 2万')
  })
})
