import { describe, it, expect } from 'vitest'
import { rideHintText } from '../shared/travel'

describe('骑乘提示文案 rideHintText', () => {
  it('未骑乘时提示可按骑乘，文案含「骑乘」', () => {
    const s = rideHintText(false)
    expect(s.length).toBeGreaterThan(0)
    expect(s).toContain('骑乘')
  })

  it('骑乘时提示可下马，文案含「下马」', () => {
    expect(rideHintText(true)).toContain('下马')
  })

  it('两种状态文案不同', () => {
    expect(rideHintText(false)).not.toBe(rideHintText(true))
  })

  it('非布尔入参退化成未骑乘，不抛错', () => {
    expect(rideHintText(null as unknown as boolean)).toBe(rideHintText(false))
    expect(rideHintText('yes' as unknown as boolean)).toBe(rideHintText(false))
  })

  it('确定性：同状态两次相等', () => {
    expect(rideHintText(true)).toBe(rideHintText(true))
  })
})
