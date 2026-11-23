import { describe, it, expect } from 'vitest'
import { DAY_LENGTH_S, TICK_RATE } from '../shared/constants'
import { DayWatch, dayPhase, dayTimeOf, easeInOut, skyOf } from '../client/render/sky'

describe('dayTimeOf', () => {
  it('从 tick 现算 —— 天色不进协议，快照里本来就有 tick，'
    + '两端各算必然同值', () => {
    expect(dayTimeOf(0)).toBe(0)
    expect(dayTimeOf(TICK_RATE * DAY_LENGTH_S / 2)).toBeCloseTo(0.5)
  })

  it('循环 —— 一圈走完从头再来', () => {
    const oneDay = TICK_RATE * DAY_LENGTH_S
    expect(dayTimeOf(oneDay)).toBeCloseTo(0)
    expect(dayTimeOf(oneDay * 3.25)).toBeCloseTo(0.25)
  })

  it('非有限 tick 退化成 0，不把天色变成 NaN', () => {
    expect(dayTimeOf(NaN)).toBe(0)
    expect(Number.isFinite(dayTimeOf(Infinity))).toBe(true)
  })

  it('永远落在 [0,1)', () => {
    for (const tick of [0, 1, 999, 123456, 7654321]) {
      const t = dayTimeOf(tick)
      expect(t).toBeGreaterThanOrEqual(0)
      expect(t).toBeLessThan(1)
    }
  })

  it('非有限 tick 退化成 0 —— NaN/Infinity 不该变成 NaN 的天色', () => {
    expect(dayTimeOf(NaN)).toBe(0)
    expect(dayTimeOf(Infinity)).toBe(0)
    expect(dayTimeOf(-Infinity)).toBe(0)
  })

  it('服务器刚起来时是**白天** —— 从半夜开局的话第一眼看到的是一片黑', () => {
    expect(skyOf(dayTimeOf(0)).alpha).toBeLessThan(0.05)
  })
})

describe('skyOf', () => {
  it('首尾接得上 —— 接不上的话每过一圈画面会跳一下', () => {
    expect(skyOf(0)).toEqual(skyOf(1))
    expect(skyOf(0.999).alpha).toBeCloseTo(skyOf(0).alpha, 1)
  })

  it('正午不上色', () => {
    expect(skyOf(0.1).alpha).toBeLessThan(0.05)
  })

  it('夜里最重，黄昏其次 —— 顺序反了的话「天黑」这件事就读不出来', () => {
    expect(skyOf(0.85).alpha).toBeGreaterThan(skyOf(0.5).alpha)
    expect(skyOf(0.5).alpha).toBeGreaterThan(skyOf(0.1).alpha)
  })

  it('再黑也留得住画面 —— 盖死了就没法玩了', () => {
    for (let i = 0; i <= 100; i++) {
      const a = skyOf(i / 100).alpha
      expect(a).toBeGreaterThanOrEqual(0)
      expect(a).toBeLessThanOrEqual(0.5)
    }
  })

  it('色值一律是合法的 24 位整数', () => {
    for (let i = 0; i <= 100; i++) {
      const c = skyOf(i / 100).color
      expect(Number.isInteger(c)).toBe(true)
      expect(c).toBeGreaterThanOrEqual(0)
      expect(c).toBeLessThanOrEqual(0xffffff)
    }
  })

  it('非有限输入退化成正午 —— NaN 不该漏成 NaN 的颜色与浓度', () => {
    expect(skyOf(NaN)).toEqual(skyOf(0))
    expect(skyOf(Infinity)).toEqual(skyOf(0))
    expect(skyOf(-Infinity)).toEqual(skyOf(0))
  })

  it('夜里偏冷、黄昏偏暖 —— 两段用同一个色的话只剩明暗一维', () => {
    const dusk = skyOf(0.5).color
    const night = skyOf(0.85).color
    const red = (c: number) => (c >> 16) & 0xff
    const blue = (c: number) => c & 0xff
    expect(red(dusk)).toBeGreaterThan(blue(dusk))
    expect(blue(night)).toBeGreaterThan(red(night))
  })

  it('变化是连续的 —— 相邻两帧跳一大截会看到闪烁', () => {
    for (let i = 0; i < 1000; i++) {
      const a = skyOf(i / 1000).alpha
      const b = skyOf((i + 1) / 1000).alpha
      expect(Math.abs(a - b)).toBeLessThan(0.02)
    }
  })

  it('关键帧接缝处导数连续 —— 线性插值在每段起止折一下，昼夜过渡会「顿」一下', () => {
    const eps = 0.0005
    const slope = (a: number, b: number): number =>
      (skyOf(b).alpha - skyOf(a).alpha) / (b - a)
    for (const stop of [0.38, 0.5, 0.62, 0.84, 0.94]) {
      const left = slope(stop - 2 * eps, stop - eps)
      const right = slope(stop + eps, stop + 2 * eps)
      expect(Math.abs(left), `t=${stop} 左侧斜率 ${left}`).toBeLessThan(0.15)
      expect(Math.abs(right), `t=${stop} 右侧斜率 ${right}`).toBeLessThan(0.15)
    }
  })
})

describe('easeInOut', () => {
  it('两端取原值、中点取半 —— 插值的边界不动', () => {
    expect(easeInOut(0)).toBe(0)
    expect(easeInOut(1)).toBe(1)
    expect(easeInOut(0.5)).toBeCloseTo(0.5, 9)
  })

  it('两端导数为 0 —— 这才是接缝不折角的原因', () => {
    expect(easeInOut(0.01)).toBeLessThan(0.001)
    expect(1 - easeInOut(0.99)).toBeLessThan(0.001)
  })

  it('单调且夹在 0..1 —— 算出界会让天色倒着变', () => {
    let prev = -1
    for (let k = -0.2; k <= 1.2; k += 0.01) {
      const v = easeInOut(k)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
      expect(v).toBeGreaterThanOrEqual(prev)
      prev = v
    }
  })

  it('非有限输入退化成端点，不把天色变成 NaN', () => {
    expect(easeInOut(NaN)).toBe(0)
    expect(easeInOut(Infinity)).toBe(1)
    expect(easeInOut(-Infinity)).toBe(0)
  })
})

describe('dayPhase', () => {
  it('四段各有名字', () => {
    expect(new Set([
      dayPhase(0.1), dayPhase(0.5), dayPhase(0.8), dayPhase(0.96),
    ]).size).toBe(4)
  })

  it('白天叫白昼、深夜叫夜', () => {
    expect(dayPhase(0.1)).toContain('昼')
    expect(dayPhase(0.8)).toContain('夜')
  })

  it('非有限时刻退化成白昼 —— 与 dayTimeOf/skyOf 同一套兜底口径，'
    + '不能落到「拂晓」那段', () => {
    expect(dayPhase(NaN)).toBe(dayPhase(0))
    expect(dayPhase(Infinity)).toBe('白昼')
    expect(dayPhase(-Infinity)).toBe('白昼')
    expect(dayPhase(NaN)).toBe('白昼')
  })
})

describe('DayWatch', () => {
  it('第一次不报 —— 进游戏就弹一句「天黑了」很突兀，'
    + '玩家还没见过天亮的样子', () => {
    expect(new DayWatch().step(0.8)).toBeNull()
  })

  it('跨段报一次', () => {
    const w = new DayWatch()
    w.step(0.1)
    expect(w.step(0.5)).toBe(dayPhase(0.5))
  })

  it('同一段里不重复报', () => {
    const w = new DayWatch()
    w.step(0.1)
    w.step(0.5)
    expect(w.step(0.52)).toBeNull()
  })

  it('绕回来还能再报 —— 第二天的黄昏也该报', () => {
    const w = new DayWatch()
    w.step(0.1)
    w.step(0.5)
    w.step(0.8)
    w.step(0.96)
    w.step(0.1)
    expect(w.step(0.5)).toBe(dayPhase(0.5))
  })
})
