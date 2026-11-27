import { describe, it, expect } from 'vitest'
import { bagAdvice } from '../shared/companion/bagAdvice'
import { inventoryKindCounts, bagFullText } from '../shared/bagGuide'

describe('bagAdvice', () => {
  it('matches kind counts', () => {
    const inv = [{ itemId: 'jinchuangyao', count: 2 }]
    expect(bagAdvice(inv).counts).toEqual(inventoryKindCounts(inv))
    expect(bagAdvice(inv).text).toBe(bagFullText(1))
  })
  it('bad inventory gives zeros', () => {
    expect(bagAdvice(null).used).toBe(0)
  })
})
