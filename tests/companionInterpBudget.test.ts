import { describe, it, expect } from 'vitest'
import { interpBudget } from '../shared/companion/interpBudget'
import { INTERP_DELAY_MS } from '../shared/constants'

describe('interpBudget', () => {
  it('frames = delay over frame duration', () => {
    expect(interpBudget(20).delayMs).toBe(INTERP_DELAY_MS)
    expect(interpBudget(20).frames).toBe(2)
  })
  it('bad fps gives zero', () => { expect(interpBudget(0).frames).toBe(0) })
})
