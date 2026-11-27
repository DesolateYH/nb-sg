import { describe, it, expect } from 'vitest'
import { equipCompare } from '../shared/companion/equipCompare'

describe('equipCompare', () => {
  it('higher tier wins', () => {
    expect(equipCompare('jingtiedao', 'tiejian').winner).toBe('a')
    expect(equipCompare('tiejian', 'jingtiedao').winner).toBe('b')
  })
  it('bad ids score zero', () => {
    expect(equipCompare(null, 'constructor')).toEqual({ a: 0, b: 0, winner: '平' })
  })
})
