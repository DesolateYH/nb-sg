import { describe, it, expect } from 'vitest'
import { captureChanceOf, captureRoll } from '../shared/pet'

/** 捕捉公式完全 demo 自创：官方没有宠物捕获率资料 */
describe('灵兽捕捉与驯服', () => {
  it('稀有度越高越难抓，诱饵越好越容易抓', () => {
    expect(captureChanceOf('lingdie', 10, 10, 'none')).toBeGreaterThan(
      captureChanceOf('kun', 10, 10, 'none'),
    )
    expect(captureChanceOf('kun', 10, 10, 'basic')).toBeGreaterThan(
      captureChanceOf('kun', 10, 10, 'none'),
    )
    expect(captureChanceOf('kun', 10, 10, 'fine')).toBeGreaterThan(
      captureChanceOf('kun', 10, 10, 'basic'),
    )
  })

  it('见闻等级高于野兽等级时更容易抓，等级差参与计算', () => {
    expect(captureChanceOf('xueling', 20, 10, 'none')).toBeGreaterThan(
      captureChanceOf('xueling', 10, 10, 'none'),
    )
    expect(captureChanceOf('xueling', 5, 20, 'none')).toBeLessThan(
      captureChanceOf('xueling', 10, 10, 'none'),
    )
  })

  it('成功率恒夹在 [5,95]，未知 id 与非有限输入也不越界', () => {
    for (const lv of [-999, 0, 1, Number.NaN, 999]) {
      for (const bait of ['none', 'basic', 'fine', 'bogus'] as const) {
        const c = captureChanceOf('no-such-pet', lv, lv, bait)
        expect(c).toBeGreaterThanOrEqual(5)
        expect(c).toBeLessThanOrEqual(95)
        expect(Number.isInteger(c)).toBe(true)
      }
    }
    expect(captureChanceOf('kun', 999, -999, 'fine')).toBe(95)
    expect(captureChanceOf('kun', -999, 999, 'none')).toBe(5)
  })

  it('极端有限等级差不会溢出成最小成功率', () => {
    expect(captureChanceOf('kun', 1e308, -1e308, 'fine')).toBe(95)
    expect(captureChanceOf('kun', -1e308, 1e308, 'none')).toBe(5)
  })

  it('captureRoll 用 0..99 的整数随机判定，边界是「小于成功率」', () => {
    expect(captureRoll(50, 49)).toBe(true)
    expect(captureRoll(50, 50)).toBe(false)
    expect(captureRoll(0, 0)).toBe(false)
    expect(captureRoll(100, 99)).toBe(true)
    expect(captureRoll(50, 999)).toBe(false)
    expect(captureRoll(50, -5)).toBe(true)
    expect(captureRoll(50, Number.NaN)).toBe(false)
  })
})
