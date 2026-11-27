import { describe, it, expect } from 'vitest'
import { cycleGuide } from '../shared/companion/cycleGuide'
import { DAY_LENGTH_S } from '../shared/constants'

describe('cycleGuide', () => {
  it('lists known cycles with positive seconds', () => {
    const rows = cycleGuide()
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.find((r) => r.name === '昼夜')!.seconds).toBe(DAY_LENGTH_S)
    expect(rows.every((r) => r.seconds > 0)).toBe(true)
  })
})
