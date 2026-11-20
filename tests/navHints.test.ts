import { describe, expect, it } from 'vitest'
import { bearingLabel, distanceLabel, etaText } from '../client/ui/navHints'

describe('bearingLabel — 导航方位文字', () => {
  it('八个方向各说一个词，世界 y 向下为南', () => {
    expect(bearingLabel(0, -100)).toBe('北')
    expect(bearingLabel(100, -100)).toBe('东北')
    expect(bearingLabel(100, 0)).toBe('东')
    expect(bearingLabel(100, 100)).toBe('东南')
    expect(bearingLabel(0, 100)).toBe('南')
    expect(bearingLabel(-100, 100)).toBe('西南')
    expect(bearingLabel(-100, 0)).toBe('西')
    expect(bearingLabel(-100, -100)).toBe('西北')
  })

  it('几乎为零与坏输入返回空串，不画出「北」误导玩家', () => {
    expect(bearingLabel(0, 0)).toBe('')
    expect(bearingLabel(0.001, 0.001)).toBe('')
    expect(bearingLabel(NaN, 1)).toBe('')
    expect(bearingLabel(1, Infinity)).toBe('')
  })
})

describe('distanceLabel — 距离读数', () => {
  it('按世界距离四舍五入成整数步', () => {
    expect(distanceLabel(0)).toBe('0 步')
    expect(distanceLabel(12.4)).toBe('12 步')
    expect(distanceLabel(12.6)).toBe('13 步')
    expect(distanceLabel(1234)).toBe('1234 步')
  })

  it('负数与非有限读数返回空串', () => {
    expect(distanceLabel(-1)).toBe('')
    expect(distanceLabel(NaN)).toBe('')
    expect(distanceLabel(Infinity)).toBe('')
  })
})

describe('etaText — 到达时间读数', () => {
  it('用速度换算秒数并向上取整', () => {
    expect(etaText(220, 220)).toBe('约 1 秒')
    expect(etaText(221, 220)).toBe('约 2 秒')
    expect(etaText(0, 220)).toBe('约 0 秒')
  })

  it('零速 / 坏输入返回空串，不报 Infinity', () => {
    expect(etaText(100, 0)).toBe('')
    expect(etaText(100, -1)).toBe('')
    expect(etaText(NaN, 220)).toBe('')
    expect(etaText(100, Infinity)).toBe('')
  })

  it('有限输入但商溢出成 Infinity 时也返回空串', () => {
    // 两个输入各自有限且为正，但 d/speed 溢出 —— 守门必须在商上再兜一道
    expect(etaText(1e308, 1e-308)).toBe('')
  })
})
