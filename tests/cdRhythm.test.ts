import { describe, expect, it } from 'vitest'
import { READY_BEAT_S, cooldownBeat } from '../client/ui/cdRhythm'

describe('cdRhythm CD 循环就绪提示', () => {
  it('CD 还早时不亮、不给提示', () => {
    expect(cooldownBeat(5, 6)).toEqual({ nearReady: false, glow: 0, hint: '' })
  })

  it('进入就绪节拍窗口时渐亮并提示即将就绪', () => {
    const b = cooldownBeat(0.6, 6)
    expect(b.nearReady).toBe(true)
    expect(b.glow).toBeGreaterThan(0)
    expect(b.glow).toBeLessThan(1)
    expect(b.hint).toBe('即将就绪')
  })

  it('越接近就绪越亮', () => {
    expect(cooldownBeat(0.3, 6).glow).toBeGreaterThan(cooldownBeat(0.9, 6).glow)
  })

  it('CD 走完时给满亮与就绪文案', () => {
    expect(cooldownBeat(0, 6)).toEqual({ nearReady: false, glow: 1, hint: '就绪' })
  })

  it('总 CD 短于节拍窗口时按总 CD 归一化', () => {
    const b = cooldownBeat(0.4, 0.8)
    expect(b.nearReady).toBe(true)
    expect(b.glow).toBeCloseTo(0.5, 10)
  })

  it('剩余时间超出总 CD 时夹回，不产生大于 1 的亮度', () => {
    const b = cooldownBeat(9, 6)
    expect(b.glow).toBe(0)
    expect(b.nearReady).toBe(false)
  })

  it('坏输入与非法总时长退化为不亮不提示', () => {
    const none = { nearReady: false, glow: 0, hint: '' }
    expect(cooldownBeat(NaN, 6)).toEqual(none)
    expect(cooldownBeat(1, 0)).toEqual(none)
    expect(cooldownBeat(1, Infinity)).toEqual(none)
    expect(cooldownBeat(-1, 0)).toEqual(none)
  })

  it('节拍窗口常量为正且在秒量级', () => {
    expect(READY_BEAT_S).toBeGreaterThan(0)
    expect(READY_BEAT_S).toBeLessThan(6)
  })
})
