import { describe, expect, it } from 'vitest'
import { cpuPercent, medianHz, perClientPerSec, tickHzOf } from '../shared/perfRate'

describe('perfRate 变异硬化：非数字不参与运算、非有限结果回退、中位数取值', () => {
  it('首 tick 非数字（null 在减法里会变成 0）不算频率', () => {
    expect(tickHzOf(null, 10, 0, 1000)).toBe(0)
  })

  it('末 tick 为字符串或首墙钟为 null 时，任一端非数字都不算频率', () => {
    expect(tickHzOf(0, '10', 0, 1000)).toBe(0)
    expect(tickHzOf(0, 10, null, 1000)).toBe(0)
  })

  it('墙钟极小导致除法溢出成无穷时回退 0', () => {
    expect(perClientPerSec(1, 1, Number.MIN_VALUE)).toBe(0)
  })

  it('字符串形式的总量或客户端数不当作数字参与除法', () => {
    expect(perClientPerSec('100', 2, 1000)).toBe(0)
    expect(perClientPerSec(100, '2', 1000)).toBe(0)
  })

  it('字符串形式的 CPU 微秒或墙钟不当作数字参与除法', () => {
    expect(cpuPercent('5000', 1000)).toBe(0)
    expect(cpuPercent(5000, '1000')).toBe(0)
  })

  it('中位数忽略零速样本，零速不拉低结果', () => {
    expect(medianHz([0, 5])).toBe(5)
  })

  it('偶数个样本取偏小的那个中位数', () => {
    expect(medianHz([1, 2, 3, 4])).toBe(2)
  })
})
