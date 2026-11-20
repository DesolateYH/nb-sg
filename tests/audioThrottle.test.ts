import { describe, it, expect } from 'vitest'
import {
  throttleDecision, throttleWindow, DEFAULT_THROTTLE_MS,
} from '../client/audio/throttle'
import { SFX_THROTTLE_MS, SfxThrottle, type SfxId } from '../client/audio/sfx'

describe('throttleDecision 节流判定', () => {
  it('首次放行并记下时间戳', () => {
    expect(throttleDecision(undefined, 1000, 60)).toEqual({ allow: true, stamp: 1000 })
  })

  it('窗口内拒绝且不改写时间戳', () => {
    expect(throttleDecision(1000, 1059, 60)).toEqual({ allow: false, stamp: 1000 })
  })

  it('边界处放行并刷新时间戳', () => {
    expect(throttleDecision(1000, 1060, 60)).toEqual({ allow: true, stamp: 1060 })
  })

  it('非有限时钟一律拒绝，且不污染已有时间戳', () => {
    for (const now of [Number.NaN, Infinity, -Infinity]) {
      expect(throttleDecision(1000, now, 60)).toEqual({ allow: false, stamp: 1000 })
      expect(throttleDecision(undefined, now, 60)).toEqual({ allow: false, stamp: undefined })
    }
  })

  it('非正/坏窗口退化为 0，任何时刻都放行', () => {
    expect(throttleDecision(1000, 1000, 0).allow).toBe(true)
    expect(throttleDecision(1000, 1000, -5).allow).toBe(true)
    expect(throttleDecision(1000, 1000, Number.NaN).allow).toBe(true)
  })

  it('与现有 SfxThrottle 在默认窗口下逐步等价', () => {
    const th = new SfxThrottle()
    let last: number | undefined
    for (const now of [0, 10, 59, 60, 61, 120, 121, Number.NaN, 500]) {
      const expected = th.allow('hit', now)
      const d = throttleDecision(last, now, throttleWindow('hit'))
      expect(d.allow, `now=${now}`).toBe(expected)
      if (d.allow) last = d.stamp
    }
  })
})

describe('throttleWindow 每个音的最小间隔', () => {
  it('默认值与 sfx.ts 的常量一致，不产生漂移', () => {
    expect(DEFAULT_THROTTLE_MS).toBe(SFX_THROTTLE_MS)
    expect(throttleWindow('hit')).toBe(SFX_THROTTLE_MS)
    expect(throttleWindow('pickup')).toBe(SFX_THROTTLE_MS)
  })

  it('播报与庆祝音窗口更长，菜单音更短', () => {
    expect(throttleWindow('zone')).toBeGreaterThan(SFX_THROTTLE_MS)
    expect(throttleWindow('levelup')).toBeGreaterThan(SFX_THROTTLE_MS)
    expect(throttleWindow('ui')).toBeLessThan(SFX_THROTTLE_MS)
  })

  it('所有窗口都是有限正数，原型链键退化为默认', () => {
    for (const id of ['hit', 'zone', 'ui', 'toString'] as SfxId[]) {
      const w = throttleWindow(id)
      expect(Number.isFinite(w)).toBe(true)
      expect(w).toBeGreaterThan(0)
    }
  })
})
