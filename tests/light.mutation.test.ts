import { describe, expect, it } from 'vitest'
import { daylightAt, litOf, shadowLengthAt, shadowOffset } from '../client/render/light'

describe('light 变异硬化：朝向长度边界与时刻分支', () => {
  it('长度恰为 1e-6 的法线按方向计算，不当作顶面', () => {
    // 1e-6 不小于阈值，应与同方向的单位法线同值；1 - 阈值 的误判会得到 1
    expect(litOf(1e-6, 0)).toBe(litOf(1, 0))
  })

  it('传入有限时刻时按时刻取影子长度，不退化为正午', () => {
    // t=0.5 是黄昏斜射的峰值 1.25
    expect(shadowLengthAt(0.5)).toBeCloseTo(1.25, 10)
    expect(shadowOffset(10, 0.5).dx).toBeCloseTo(shadowOffset(10).dx * 1.25, 10)
  })

  it('传入有限时刻时按时刻取环境光与色温，不递归到 t=0', () => {
    // t=0.5 落在黄昏关键帧上：ambient 0.8、warmth 0.12
    const d = daylightAt(0.5)
    expect(d.ambient).toBeCloseTo(0.8, 10)
    expect(d.warmth).toBeCloseTo(0.12, 10)
  })
})
