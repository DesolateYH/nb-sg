import { describe, it, expect } from 'vitest'
import { dissolveDurationMs, dissolveOf } from '../client/render/mobStage'

/**
 * 死亡消散参数。**普通怪的终点必须和既有 tween 完全一致**
 * （scaleY 0.3 / scaleX 1.15 / alpha 0 / 380ms），不能破坏既有画面；
 * 精英单独给一套更慢、更扁的节奏，让守关精英的死法和普通怪读起来不同。
 * 数值全是 demo 自创的表现参数。
 */
describe('dissolveOf —— 死亡消散参数', () => {
  it('k=0 是原样，k=1 普通怪终点与既有 tween 一字不差', () => {
    expect(dissolveOf(0, false)).toEqual({ alpha: 1, scaleX: 1, scaleY: 1 })
    expect(dissolveOf(1, false)).toEqual({ alpha: 0, scaleX: 1.15, scaleY: 0.3 })
  })

  it('精英终点更扁更慢：横向撑得更开、纵向塌得更低', () => {
    const e = dissolveOf(1, true)
    expect(e.alpha).toBe(0)
    expect(e.scaleX).toBeGreaterThan(dissolveOf(1, false).scaleX)
    expect(e.scaleY).toBeLessThan(dissolveOf(1, false).scaleY)
    expect(dissolveDurationMs(true)).toBeGreaterThan(dissolveDurationMs(false))
  })

  it('中途线性推进，不越界也不回弹', () => {
    const mid = dissolveOf(0.5, false)
    expect(mid.alpha).toBeCloseTo(0.5, 6)
    expect(mid.scaleX).toBeCloseTo(1.075, 6)
    expect(mid.scaleY).toBeCloseTo(0.65, 6)
    for (let i = 0; i <= 20; i++) {
      const p = dissolveOf(i / 20, i % 2 === 0)
      expect(p.alpha).toBeGreaterThanOrEqual(0)
      expect(p.alpha).toBeLessThanOrEqual(1)
      expect(p.scaleY).toBeGreaterThan(0)
    }
  })

  it('非有限进度退成没开始消散，有限越界夹进 0..1', () => {
    for (const k of [NaN, Infinity, -Infinity, -1]) {
      expect(dissolveOf(k, false)).toEqual({ alpha: 1, scaleX: 1, scaleY: 1 })
    }
    expect(dissolveOf(2, false)).toEqual(dissolveOf(1, false))
    expect(dissolveDurationMs(false)).toBe(380)
  })
})
