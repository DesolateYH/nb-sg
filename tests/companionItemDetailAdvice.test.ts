import { describe, it, expect } from 'vitest'
import { itemDetailAdvice } from '../shared/companion/itemDetailAdvice'
import { itemDetail } from '../shared/items'

describe('itemDetailAdvice', () => {
  it('matches item detail', () => {
    expect(itemDetailAdvice('jinchuangyao')).toEqual(itemDetail('jinchuangyao'))
  })
  it('unknown id gives null', () => {
    expect(itemDetailAdvice('constructor')).toBeNull()
    expect(itemDetailAdvice(null)).toBeNull()
  })
})
