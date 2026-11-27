import { describe, it, expect } from 'vitest'
import { desertAdvice } from '../shared/companion/desertAdvice'
import { duneResistanceAt } from '../shared/world/desertExpanse'

describe('desertAdvice', () => {
  it('matches resistance', () => {
    expect(desertAdvice(4800, 4800).resistance).toBe(duneResistanceAt(4800, 4800))
  })
  it('bad coords give zero', () => { expect(desertAdvice(NaN, 0)).toEqual({ inside: false, resistance: 0 }) })
})
