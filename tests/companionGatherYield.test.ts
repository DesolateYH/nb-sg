import { describe, it, expect } from 'vitest'
import { gatherYield, gatherYieldText } from '../shared/companion/gatherYield'

describe('gatherYield', () => {
  it('value per respawn over cycle', () => {
    expect(gatherYield('zhusun')).toBeCloseTo((1 + 3) / 2 * 10 / 45, 6)
    expect(gatherYield('constructor')).toBe(0)
  })
  it('text', () => { expect(gatherYieldText('zhusun')).toContain('每秒') })
})
