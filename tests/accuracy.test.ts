import { describe, expect, it } from 'vitest'
import { hitChanceOf, resolveHit } from '../shared/accuracy'

describe('命中与回避：官方颤栗/轻灵/破邪点数的 demo 换算', () => {
  it('基础命中 90%，命中点数每点 +1%，回避点数每点 −1%', () => {
    expect(hitChanceOf(0, 0)).toBeCloseTo(0.9, 10)
    expect(hitChanceOf(40, 0)).toBeCloseTo(1, 10) // 破邪 +40（官方仙术士凝神静心）
    expect(hitChanceOf(0, 8)).toBeCloseTo(0.82, 10) // 轻灵回避 +8（官方燕行术）
    expect(hitChanceOf(-10, 0)).toBeCloseTo(0.8, 10) // 颤栗命中 −10
  })

  it('命中率夹在 5%~100%，再高的回避也不会完全无法命中', () => {
    expect(hitChanceOf(0, 1000)).toBe(0.05)
    expect(hitChanceOf(1000, 0)).toBe(1)
  })

  it('resolveHit 按注入的 roll 判定，roll 小于命中率才命中', () => {
    expect(resolveHit(0, 0, 0.5)).toBe(true)
    expect(resolveHit(0, 0, 0.9)).toBe(false)
    expect(resolveHit(0, 8, 0.85)).toBe(false)
    expect(resolveHit(40, 0, 0.99)).toBe(true)
  })

  it('脏输入退化成基础命中，不产生 NaN 或必中/必失', () => {
    expect(hitChanceOf(Number.NaN, 0)).toBeCloseTo(0.9, 10)
    expect(hitChanceOf(0, Number.NaN)).toBeCloseTo(0.9, 10)
    expect(resolveHit(0, 0, Number.NaN)).toBe(false)
    // 负数 roll 是脏输入：不能因为小于 5% 下限就变成必中
    expect(resolveHit(0, 1000, -1)).toBe(false)
    expect(resolveHit(0, 0, -1e308)).toBe(false)
    expect(resolveHit(Number.NaN, Number.NaN, 0.5)).toBe(true)
  })
})
