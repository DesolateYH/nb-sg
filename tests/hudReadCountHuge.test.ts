import { describe, it, expect } from 'vitest'
import { compactCount } from '../client/ui/hudReadCount'

describe('compactCount 超大有限数只输出数字与中文单位（不溢出、不用科学计数法）', () => {
  it('1e308 不输出 Infinity 或 NaN', () => {
    const s = compactCount(1e308)
    expect(s).not.toMatch(/Infinity|NaN/)
    expect(s).toMatch(/^[0-9]+(\.[0-9])?亿$/)
  })

  it('1e29 不输出科学计数法', () => {
    const s = compactCount(1e29)
    expect(s).not.toMatch(/e\+/i)
    expect(s).toMatch(/^[0-9]+(\.[0-9])?亿$/)
  })

  it('Number.MAX_VALUE 同样只有数字、一位小数与单位', () => {
    expect(compactCount(Number.MAX_VALUE)).toMatch(/^[0-9]+(\.[0-9])?亿$/)
  })

  it('既有读法不变：1e8 为 1亿，12345 为 1.2万', () => {
    expect(compactCount(100000000)).toBe('1亿')
    expect(compactCount(12345)).toBe('1.2万')
  })
})
