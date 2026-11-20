import { describe, expect, it } from 'vitest'
import {
  clamp01, easeInOutQuad, easeOutCubic, lerp, tweenValue,
} from '../client/ui/motion'

/**
 * 界面动效的纯数据基元。缓动曲线 / 过渡进度 / 补间值都在这里，
 * 测试环境是 node（非 jsdom），所以这些函数不碰 DOM / Phaser，直接断言数值。
 * 参数全是 demo 自创，官方数值文档里没有动效曲线。
 */
describe('clamp01', () => {
  it('把区间内数值原样返回', () => {
    expect(clamp01(0)).toBe(0)
    expect(clamp01(0.37)).toBe(0.37)
    expect(clamp01(1)).toBe(1)
  })

  it('把越界数值夹到 [0,1]', () => {
    expect(clamp01(-3)).toBe(0)
    expect(clamp01(2.4)).toBe(1)
  })

  it('非有限数值退化为 0，不传播 NaN', () => {
    expect(clamp01(NaN)).toBe(0)
    expect(clamp01(Infinity)).toBe(0)
    expect(clamp01(-Infinity)).toBe(0)
  })
})

describe('easeOutCubic', () => {
  it('两端固定 0 / 1', () => {
    expect(easeOutCubic(0)).toBe(0)
    expect(easeOutCubic(1)).toBe(1)
  })

  it('中段先快后慢：半程已走过 0.875', () => {
    expect(easeOutCubic(0.5)).toBeCloseTo(0.875, 6)
    expect(easeOutCubic(0.25)).toBeCloseTo(1 - 0.75 ** 3, 6)
  })

  it('输入先夹到 [0,1] 再算曲线', () => {
    expect(easeOutCubic(-1)).toBe(0)
    expect(easeOutCubic(9)).toBe(1)
  })
})

describe('easeInOutQuad', () => {
  it('两端与中点固定', () => {
    expect(easeInOutQuad(0)).toBe(0)
    expect(easeInOutQuad(0.5)).toBeCloseTo(0.5, 6)
    expect(easeInOutQuad(1)).toBe(1)
  })

  it('前半段加速、后半段减速，关于中点对称', () => {
    expect(easeInOutQuad(0.25)).toBeCloseTo(2 * 0.25 ** 2, 6)
    expect(easeInOutQuad(0.75)).toBeCloseTo(1 - easeInOutQuad(0.25), 6)
  })
})

describe('lerp', () => {
  it('按进度插值，进度 0/1 落在两端', () => {
    expect(lerp(10, 20, 0)).toBe(10)
    expect(lerp(10, 20, 1)).toBe(20)
    expect(lerp(10, 20, 0.5)).toBe(15)
  })

  it('进度越界会被夹住，反向插值也成立', () => {
    expect(lerp(10, 20, -2)).toBe(10)
    expect(lerp(10, 20, 5)).toBe(20)
    expect(lerp(20, 10, 0.25)).toBe(17.5)
  })

  it('任一入参非有限时退化到有限起点，再不行给 0', () => {
    expect(lerp(10, 20, NaN)).toBe(10)
    expect(lerp(10, NaN, 0.5)).toBe(10)
    expect(lerp(NaN, 20, 0.5)).toBe(0)
  })
})

describe('tweenValue', () => {
  it('按耗时与时长推进补间，耗尽时间落在终点', () => {
    expect(tweenValue(0, 100, 0, 1000)).toBe(0)
    expect(tweenValue(0, 100, 500, 1000)).toBeCloseTo(87.5, 4) // easeOutCubic
    expect(tweenValue(0, 100, 1000, 1000)).toBe(100)
    expect(tweenValue(0, 100, 5000, 1000)).toBe(100)
  })

  it('时长非正或非有限时直接落在终点，不做除法', () => {
    expect(tweenValue(0, 100, 500, 0)).toBe(100)
    expect(tweenValue(0, 100, 500, -1)).toBe(100)
    expect(tweenValue(0, 100, 500, NaN)).toBe(100)
  })

  it('起点等于终点时短路返回，负数耗时夹到起点', () => {
    expect(tweenValue(7, 7, 500, 1000)).toBe(7)
    expect(tweenValue(10, 20, -5, 1000)).toBe(10)
  })

  it('支持自定义缓动函数', () => {
    expect(tweenValue(0, 10, 500, 1000, (t) => t)).toBeCloseTo(5, 6)
  })

  it('非有限端点不会让补间产出 NaN', () => {
    expect(tweenValue(NaN, 10, 500, 1000)).toBe(0)
    expect(tweenValue(0, Infinity, 500, 1000)).toBe(0)
  })
})
