import { describe, expect, it } from 'vitest'
import { approach } from '../client/render/easing'

describe('easing 变异硬化：时间常数守门', () => {
  it('时间常数为 0 退化为 1ms，不会一帧直接吸到目标', () => {
    // 若 0 被当作合法 tau，exp(-dt/0) 得 0，整段一帧到 10
    expect(approach(0, 10, 1, 0)).toBe(approach(0, 10, 1, 1))
    expect(approach(0, 10, 1, 0)).toBeLessThan(10)
  })

  it('负的或无限的时间常数退化为 1ms', () => {
    expect(approach(0, 10, 16, -100)).toBe(approach(0, 10, 16, 1))
    expect(approach(0, 10, 16, Infinity)).toBe(approach(0, 10, 16, 1))
  })
})
