import { describe, it, expect } from 'vitest'
import * as bg from '../shared/bagGuide'
import { INVENTORY_SLOTS } from '../shared/constants'

describe('bagGuide.bagFullText', () => {
  it('shows used/total slots and a full warning at capacity', () => {
    expect(bg.bagFullText(INVENTORY_SLOTS)).toContain('背包已满')
    expect(bg.bagFullText(INVENTORY_SLOTS)).toContain(String(INVENTORY_SLOTS))
    const partial = bg.bagFullText(3)
    expect(partial).toContain('3')
    expect(partial).toContain(String(INVENTORY_SLOTS))
    expect(partial).not.toContain('已满')
  })

  it('clamps bad counts to zero', () => {
    expect(bg.bagFullText(NaN)).toContain('0')
    expect(bg.bagFullText(-5)).toContain('0')
  })
})
