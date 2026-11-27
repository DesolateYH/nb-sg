import { describe, it, expect } from 'vitest'
import { teleportAdvice } from '../shared/companion/teleportAdvice'
import { STOCK } from '../shared/npc'

describe('teleportAdvice', () => {
  it('uses scroll price', () => {
    expect(teleportAdvice(100).cost).toBe(STOCK.huichengfu)
    expect(teleportAdvice(100).canScroll).toBe(true)
    expect(teleportAdvice(10).canScroll).toBe(false)
  })
  it('bad money gives false', () => {
    expect(teleportAdvice(NaN).canScroll).toBe(false)
  })
})
