import { describe, it, expect } from 'vitest'
import { compactCount } from '../client/ui/hudReadCount'

describe('compactCount（HUD 大数值缩写）', () => {
  it('不足一万照实写，小数向下取整', () => {
    expect(compactCount(0)).toBe('0')
    expect(compactCount(1)).toBe('1')
    expect(compactCount(9999)).toBe('9999')
    expect(compactCount(3.7)).toBe('3')
  })

  it('满万用「万」，只留一位小数并向下截断', () => {
    expect(compactCount(10000)).toBe('1万')
    expect(compactCount(12000)).toBe('1.2万')
    expect(compactCount(12345)).toBe('1.2万')
    expect(compactCount(19999)).toBe('1.9万')
    expect(compactCount(20000)).toBe('2万')
  })

  it('满亿用「亿」，同样截断到一位小数', () => {
    expect(compactCount(100000000)).toBe('1亿')
    expect(compactCount(123456789)).toBe('1.2亿')
  })

  it('万一级的截断不会进位成 10.0万', () => {
    expect(compactCount(99999999)).toBe('9999.9万')
  })

  it('非有限或负数返回空串，不印 NaN / Infinity', () => {
    expect(compactCount(NaN)).toBe('')
    expect(compactCount(Infinity)).toBe('')
    expect(compactCount(-1)).toBe('')
  })
})
