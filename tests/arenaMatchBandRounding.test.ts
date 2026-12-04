import { describe, expect, it } from 'vitest'
import { matchBandLine } from '../shared/arenaMatchBand'

describe('matchBandLine 定档与显示必须用同一个取整分差', () => {
  it('分差 50.4 与 50 显示同一档、同一数字', () => {
    expect(matchBandLine(1000, 1050.4)).toBe(matchBandLine(1000, 1050))
    expect(matchBandLine(1000, 1050.4)).toBe('势均力敌（分差 50）')
  })

  it('分差 50.5 取整为 51，档位也随之进入略有差距', () => {
    expect(matchBandLine(1000, 1050.5)).toBe('略有差距（分差 51）')
  })

  it('两端积分相差超过有限范围（溢出成 Infinity）时仍给出实力悬殊文案，而不是空串', () => {
    const line = matchBandLine(-1e308, 1e308)
    expect(line).not.toBe('')
    expect(line.startsWith('实力悬殊')).toBe(true)
  })

  it('任一积分非有限仍然返回空串（不受溢出分支影响）', () => {
    expect(matchBandLine(Number.NaN, 1e308)).toBe('')
    expect(matchBandLine(1000, Number.POSITIVE_INFINITY)).toBe('')
  })
})
