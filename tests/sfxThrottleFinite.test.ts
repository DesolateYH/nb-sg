import { describe, it, expect } from 'vitest'
import { SfxThrottle, SFX_THROTTLE_MS } from '../client/audio/sfx'

describe('SfxThrottle 的非有限时钟', () => {
  it('NaN / ±Infinity 不写进时间戳，也不会让节流永久失效', () => {
    const th = new SfxThrottle()
    expect(th.allow('hit', Number.NaN)).toBe(false)
    expect(th.allow('hit', Number.POSITIVE_INFINITY)).toBe(false)
    expect(th.allow('hit', Number.NEGATIVE_INFINITY)).toBe(false)

    // 坏时钟没污染状态：正常时间轴上的节流照常工作
    expect(th.allow('hit', 1000)).toBe(true)
    expect(th.allow('hit', 1000 + SFX_THROTTLE_MS - 1)).toBe(false)
    expect(th.allow('hit', 1000 + SFX_THROTTLE_MS)).toBe(true)
  })

  it('正常有限时钟逐位不变，不同 id 互不影响', () => {
    const th = new SfxThrottle()
    expect(th.allow('hit', 10)).toBe(true)
    expect(th.allow('hit', 20)).toBe(false)
    expect(th.allow('cast', 20)).toBe(true)
  })
})
