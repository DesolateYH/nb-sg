import { describe, it, expect } from 'vitest'
import { networkBudget } from '../shared/companion/networkBudget'
import { INPUT_SEND_MS } from '../shared/constants'

describe('networkBudget', () => {
  it('packets scale with seconds', () => {
    expect(networkBudget(1).packets).toBe(Math.floor(1000 / INPUT_SEND_MS))
    expect(networkBudget(2).packets).toBe(networkBudget(1).packets * 2)
  })
  it('bad seconds gives zero', () => { expect(networkBudget(NaN)).toEqual({ packets: 0, bytes: 0 }) })
  it('byte count stays a safe integer', () => {
    const r = networkBudget(1e14)
    expect(Number.isSafeInteger(r.bytes)).toBe(true)
    expect(r.bytes).toBe(0)
  })
})
