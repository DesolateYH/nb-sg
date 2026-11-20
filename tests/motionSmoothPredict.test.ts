import { describe, expect, it } from 'vitest'
import { predictLead } from '../client/net/motionSmooth'

describe('predictLead — 远端位置预测', () => {
  it('按速度 × 提前量线性外推', () => {
    expect(predictLead({ x: 10, y: 20 }, { x: 100, y: 0 }, 100, 1000)).toEqual({ x: 20, y: 20 })
  })

  it('提前量为负或零时不外推', () => {
    expect(predictLead({ x: 10, y: 20 }, { x: 100, y: 0 }, 0, 1000)).toEqual({ x: 10, y: 20 })
    expect(predictLead({ x: 10, y: 20 }, { x: 100, y: 0 }, -100, 1000)).toEqual({ x: 10, y: 20 })
  })

  it('外推距离被 maxPx 限幅，坏包不会把人甩出地图', () => {
    const out = predictLead({ x: 0, y: 0 }, { x: 100000, y: 0 }, 1000, 240)
    expect(Math.hypot(out.x, out.y)).toBeCloseTo(240, 6)
  })

  it('限幅保持方向', () => {
    // 速度 (600,800) 外推 1s 本应走 1000px，被 cap=100 限幅后方向仍是 3:4
    const out = predictLead({ x: 0, y: 0 }, { x: 600, y: 800 }, 1000, 100)
    expect(out.x).toBeCloseTo(60, 5)
    expect(out.y).toBeCloseTo(80, 5)
    expect(Math.hypot(out.x, out.y)).toBeCloseTo(100, 5)
  })

  it('非有限输入退到起点坐标', () => {
    expect(predictLead({ x: 10, y: 20 }, { x: NaN, y: 0 }, 100, 1000)).toEqual({ x: 10, y: 20 })
    expect(predictLead({ x: NaN, y: 20 }, { x: 1, y: 0 }, 100, 1000)).toEqual({ x: 0, y: 0 })
    expect(predictLead({ x: 10, y: 20 }, { x: 1, y: 0 }, NaN, 1000)).toEqual({ x: 10, y: 20 })
    expect(predictLead({ x: 10, y: 20 }, { x: 1, y: 0 }, 100, 0)).toEqual({ x: 10, y: 20 })
  })

  it('m*lead 中间乘积溢出不应提前钳到上限（falsifier 场景）', () => {
    // 真实位移 1e307 远低于 cap=1e308；先乘 m*lead=1e310 会溢出成 Infinity
    const out = predictLead({ x: 0, y: 0 }, { x: 1e308, y: 0 }, 100, 1e308)
    expect(out.x / 1e307).toBeCloseTo(1, 6)
    expect(Math.hypot(out.x, out.y)).toBeLessThan(1e308)
  })

  it('速度为零时原地不动', () => {
    expect(predictLead({ x: 7, y: 8 }, { x: 0, y: 0 }, 100, 1000)).toEqual({ x: 7, y: 8 })
  })
})
