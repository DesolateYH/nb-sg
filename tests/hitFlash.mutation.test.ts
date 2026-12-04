import { describe, expect, it } from 'vitest'
import { FLASH_MS, FlashBuffer } from '../client/render/hitFlash'

describe('hitFlash 变异硬化：到期边界与非有限时刻', () => {
  it('闪白恰好到期的那一刻已经过期，不再领走待领值', () => {
    const buf = new FlashBuffer()
    buf.mark('a', 0)
    expect(buf.consume('a', FLASH_MS)).toBe(0)
  })

  it('非有限的当前时刻不领走闪白（-Infinity 不是「很早以前」）', () => {
    const buf = new FlashBuffer()
    buf.mark('a', 0)
    expect(buf.consume('a', -Infinity)).toBe(0)
  })
})
