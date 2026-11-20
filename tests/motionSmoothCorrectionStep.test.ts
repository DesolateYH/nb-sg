import { describe, expect, it } from 'vitest'
import { smoothCorrectionStep } from '../client/net/motionSmooth'

describe('smoothCorrectionStep — 平滑纠偏逐步逼近', () => {
  it('每步最多走 maxStep，不一次跳到目标', () => {
    const out = smoothCorrectionStep({ x: 0, y: 0 }, { x: 100, y: 0 }, 10)
    expect(out).toEqual({ x: 10, y: 0 })
  })

  it('剩余距离不足 maxStep 时精确落到目标，不过冲', () => {
    expect(smoothCorrectionStep({ x: 97, y: 0 }, { x: 100, y: 0 }, 10)).toEqual({ x: 100, y: 0 })
  })

  it('斜向距离同样按总距离限步，方向保持', () => {
    const out = smoothCorrectionStep({ x: 0, y: 0 }, { x: 3, y: 4 }, 1)
    expect(out.x).toBeCloseTo(0.6, 6)
    expect(out.y).toBeCloseTo(0.8, 6)
  })

  it('已经到位时原地不动', () => {
    expect(smoothCorrectionStep({ x: 5, y: 5 }, { x: 5, y: 5 }, 10)).toEqual({ x: 5, y: 5 })
  })

  it('非有限输入退到起点', () => {
    expect(smoothCorrectionStep({ x: 1, y: 2 }, { x: NaN, y: 0 }, 10)).toEqual({ x: 1, y: 2 })
    expect(smoothCorrectionStep({ x: NaN, y: 2 }, { x: 5, y: 0 }, 10)).toEqual({ x: 0, y: 0 })
    expect(smoothCorrectionStep({ x: 1, y: 2 }, { x: 5, y: 0 }, NaN)).toEqual({ x: 1, y: 2 })
  })

  it('非正 maxStep 原地不动', () => {
    expect(smoothCorrectionStep({ x: 0, y: 0 }, { x: 5, y: 0 }, 0)).toEqual({ x: 0, y: 0 })
    expect(smoothCorrectionStep({ x: 0, y: 0 }, { x: 5, y: 0 }, -1)).toEqual({ x: 0, y: 0 })
  })

  it('返回新对象', () => {
    const src = { x: 0, y: 0 }
    const out = smoothCorrectionStep(src, { x: 5, y: 0 }, 1)
    out.x = 999
    expect(src.x).toBe(0)
  })
})
