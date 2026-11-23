import { describe, it, expect, vi, afterEach } from 'vitest'
import { nearNpc, MERCHANT, NPC_RANGE } from '../shared/npc'

afterEach(() => vi.restoreAllMocks())

describe('nearNpc 轴早退', () => {
  it('远离 NPC 时不开方，直接判否', () => {
    const spy = vi.spyOn(Math, 'hypot')
    expect(nearNpc(MERCHANT, MERCHANT.x + NPC_RANGE + 1, MERCHANT.y)).toBe(false)
    expect(spy).not.toHaveBeenCalled()
  })

  it('站在 NPC 上时判 true 且仍开方', () => {
    const spy = vi.spyOn(Math, 'hypot')
    expect(nearNpc(MERCHANT, MERCHANT.x, MERCHANT.y)).toBe(true)
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('两轴都在范围内但斜距超出时仍判否', () => {
    expect(nearNpc(MERCHANT, MERCHANT.x + NPC_RANGE - 1, MERCHANT.y + NPC_RANGE - 1)).toBe(false)
  })
})
