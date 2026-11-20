import { describe, it, expect } from 'vitest'

/**
 * 受击闪白：屏幕外的实体也会挨打，视图晚建出来时不该把这次受击丢掉。
 * FLASH_MS 是 demo 自创表现时长，与服务端伤害无关。
 */
import { FlashBuffer, flashAmount, FLASH_MS } from '../client/render/hitFlash'

describe('flashAmount', () => {
  it('命中瞬间为 1，线性衰减到 0，结束后保持 0', () => {
    const until = 1000 + FLASH_MS
    expect(flashAmount(until, 1000)).toBeCloseTo(1, 6)
    expect(flashAmount(until, 1000 + FLASH_MS / 2)).toBeCloseTo(0.5, 6)
    expect(flashAmount(until, until)).toBe(0)
    expect(flashAmount(until, 2000)).toBe(0)
  })

  it('未来 / 坏时间戳不产出 NaN', () => {
    expect(flashAmount(NaN, 1000)).toBe(0)
    expect(flashAmount(1000, NaN)).toBe(0)
    expect(flashAmount(Infinity, 1000)).toBe(0)
    expect(Number.isFinite(flashAmount(1000 + FLASH_MS, Infinity))).toBe(true)
  })
})

describe('FlashBuffer', () => {
  it('视图还没建出来时记下受击，建出来后仍会闪', () => {
    const b = new FlashBuffer()
    b.mark('mob-3', 1000)
    const until = b.consume('mob-3', 1050)
    expect(until).toBe(1000 + FLASH_MS)
    expect(flashAmount(until, 1050)).toBeCloseTo(0.545, 2)
  })

  it('consume 只取一次，不会在后续帧重复闪', () => {
    const b = new FlashBuffer()
    b.mark('mob-3', 1000)
    expect(b.consume('mob-3', 1000)).toBe(1000 + FLASH_MS)
    expect(b.consume('mob-3', 1010)).toBe(0)
  })

  it('过期的待领受击不再生效', () => {
    const b = new FlashBuffer()
    b.mark('mob-3', 1000)
    expect(b.consume('mob-3', 1000 + FLASH_MS + 1)).toBe(0)
  })

  it('重复受击取最后一次，坏时间戳被忽略', () => {
    const b = new FlashBuffer()
    b.mark('p-1', 1000)
    b.mark('p-1', 1100)
    expect(b.consume('p-1', 1100)).toBe(1100 + FLASH_MS)
    b.mark('p-2', NaN)
    expect(b.consume('p-2', 1000)).toBe(0)
  })

  it('clear 清掉全部待领', () => {
    const b = new FlashBuffer()
    b.mark('p-1', 1000)
    b.clear()
    expect(b.consume('p-1', 1000)).toBe(0)
  })
})
