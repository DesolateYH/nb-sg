import { describe, it, expect } from 'vitest'
import { dropValue, dropValueText } from '../shared/companion/dropValue'
import { MOBS } from '../shared/mobs'

describe('dropValue', () => {
  it('expected value from drops', () => {
    const v = dropValue('zhuyeqing')
    expect(v).toBeGreaterThanOrEqual(0)
    expect(Number.isFinite(v)).toBe(true)
  })
  it('unknown mob gives zero', () => {
    expect(dropValue(null)).toBe(0)
    expect(dropValue('constructor')).toBe(0)
  })
  it('text', () => { expect(dropValueText('zhuyeqing')).toContain('五铢') })
})
