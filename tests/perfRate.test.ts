import { describe, it, expect } from 'vitest'
import {
  tickHzOf, medianHz, perClientPerSec, cpuPercent, safeRatio, formatRate,
} from '../shared/perfRate'

describe('perfRate 压测频率健壮计算', () => {
  it('单个机器人窗口算出真实 tick 频率', () => {
    expect(tickHzOf(10, 60, 1000, 3000)).toBe(25)
    expect(tickHzOf(0, 20, 0, 1000)).toBe(20)
  })

  it('坏窗口一律回退 0，绝不产 NaN/Infinity/负频率', () => {
    expect(tickHzOf(null, 10, 0, 1000)).toBe(0)
    expect(tickHzOf(10, 10, 0, 1000)).toBe(0)       // tick 没推进
    expect(tickHzOf(20, 10, 0, 1000)).toBe(0)       // tick 倒退
    expect(tickHzOf(10, 20, 1000, 1000)).toBe(0)    // 墙钟没动
    expect(tickHzOf(10, 20, 2000, 1000)).toBe(0)    // 墙钟倒退
    expect(tickHzOf(NaN, 20, 0, 1000)).toBe(0)
    expect(tickHzOf(10, Infinity, 0, 1000)).toBe(0)
  })

  it('单样本中位数就是这个样本，空样本/坏样本给 0', () => {
    expect(medianHz([20])).toBe(20)
    expect(medianHz([10, 20, 30])).toBe(20)
    expect(medianHz([])).toBe(0)
    expect(medianHz([NaN, Infinity, -1])).toBe(0)
    expect(medianHz('nope')).toBe(0)
  })

  it('每客户端速率在 0 客户端/0 窗口下回退 0', () => {
    expect(perClientPerSec(100, 2, 1000)).toBe(50)
    expect(perClientPerSec(100, 0, 1000)).toBe(0)
    expect(perClientPerSec(100, 2, 0)).toBe(0)
    expect(perClientPerSec(NaN, 2, 1000)).toBe(0)
  })

  it('cpu 百分比与压缩比同样收住坏输入', () => {
    expect(cpuPercent(100000, 1000)).toBe(10)
    expect(cpuPercent(100000, 0)).toBe(0)
    expect(safeRatio(10, 2)).toBe(5)
    expect(safeRatio(10, 0)).toBe(1)
    expect(safeRatio(NaN, 2)).toBe(1)
  })

  it('格式化频率永远是可读数字，不吐 NaN', () => {
    expect(formatRate(20)).toBe('20.00')
    expect(formatRate(NaN)).toBe('0.00')
    expect(formatRate(-1)).toBe('0.00')
  })
})
