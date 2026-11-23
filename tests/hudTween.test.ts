import { describe, expect, it } from 'vitest'
import {
  HUD_TWEEN_HALFLIFE_MS, approachNumber, displayInt, hudReadout,
} from '../client/ui/hudTween'

/** HUD 数值变化的补间。纯数据，可在 node 断言；半衰期与最小步长 demo 自创。 */
describe('approachNumber', () => {
  it('每过一个半衰期走完剩余距离的一半', () => {
    expect(approachNumber(0, 100, 0, 110)).toBe(0)
    expect(approachNumber(0, 100, 110, 110)).toBeCloseTo(50, 6)
    expect(approachNumber(0, 100, 220, 110)).toBeCloseTo(75, 6)
  })

  it('时间足够长收敛到目标，不越过目标', () => {
    expect(approachNumber(0, 100, 100000, 110)).toBeCloseTo(100, 6)
    expect(approachNumber(100, 0, 100000, 110)).toBeCloseTo(0, 6)
    for (const dt of [0, 10, 110, 500, 10000]) {
      const v = approachNumber(20, 80, dt, 110)
      expect(v).toBeGreaterThanOrEqual(20)
      expect(v).toBeLessThanOrEqual(80)
    }
  })

  it('差值已经小于半单位时直接吸附到目标', () => {
    expect(approachNumber(79.8, 80, 16, 110)).toBe(80)
    expect(approachNumber(80.2, 80, 16, 110)).toBe(80)
  })

  it('非有限或负的入参不传播 NaN / 不倒退', () => {
    expect(approachNumber(NaN, 100, 16, 110)).toBe(100)
    expect(approachNumber(0, NaN, 16, 110)).toBe(0)
    expect(approachNumber(0, Infinity, 16, 110)).toBe(0)
    expect(approachNumber(0, 100, NaN, 110)).toBe(0)
    expect(approachNumber(0, 100, -5, 110)).toBe(0)
    expect(approachNumber(0, 100, 16, 0)).toBe(0)
    expect(approachNumber(0, 100, 16, NaN)).toBe(0)
  })
})

describe('hudReadout', () => {
  it('小差值在 60fps 下逐帧推进，不因四舍五入卡在起点', () => {
    let shown = 10
    for (let i = 0; i < 5; i++) shown = hudReadout(shown, 13, 16.7)
    expect(shown).toBeGreaterThan(10)
    expect(displayInt(shown)).toBeGreaterThanOrEqual(11)
  })

  it('每帧都朝目标单调推进，且不越过目标', () => {
    for (const [from, to] of [[100, 80], [80, 100], [10, 13]] as const) {
      let shown: number = from
      for (let i = 0; i < 40; i++) {
        const next = hudReadout(shown, to, 16.7)
        if (to > from) expect(next).toBeGreaterThanOrEqual(shown)
        else expect(next).toBeLessThanOrEqual(shown)
        shown = next
      }
      expect(displayInt(shown)).toBe(to)
    }
  })

  it('相同值不动，时间非有限或负时保持旧值', () => {
    expect(hudReadout(50, 50, 16.7)).toBe(50)
    expect(hudReadout(50, 80, NaN)).toBe(50)
    expect(hudReadout(50, 80, -1)).toBe(50)
    expect(hudReadout(NaN, 80, 16.7)).toBe(80)
    expect(hudReadout(50, NaN, 16.7)).toBe(50)
  })
})

describe('displayInt', () => {
  it('把浮点读数四舍五入成整数，非有限退化为 0', () => {
    expect(displayInt(90.4)).toBe(90)
    expect(displayInt(90.6)).toBe(91)
    expect(displayInt(NaN)).toBe(0)
    expect(displayInt(Infinity)).toBe(0)
  })

  it('按默认半衰期逼近后给整数显示值', () => {
    expect(displayInt(hudReadout(100, 80, 0))).toBe(100)
    expect(displayInt(hudReadout(100, 80, HUD_TWEEN_HALFLIFE_MS))).toBe(90)
    expect(displayInt(hudReadout(100, 80, 100000))).toBe(80)
  })
})
