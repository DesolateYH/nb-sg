import { describe, it, expect } from 'vitest'
import { defenseAdvice, defenseAdviceText } from '../shared/companion/defenseAdvice'
import { ZERO_ATTRS } from '../shared/attrs'
import { defenseOf, mitigationOf } from '../shared/defense'

describe('defenseAdvice', () => {
  it('matches defense derivation', () => {
    const r = defenseAdvice(ZERO_ATTRS)
    expect(r.defense).toBe(defenseOf(ZERO_ATTRS))
    expect(r.mitigation).toBe(mitigationOf(r.defense))
    expect(r.taken).toBeCloseTo(1 - r.mitigation, 6)
  })
  it('bad attrs give zeros', () => {
    expect(defenseAdvice(null)).toEqual({ defense: 0, mitigation: 0, taken: 0 })
  })
  it('text', () => { expect(defenseAdviceText(ZERO_ATTRS)).toContain('减伤') })
})
