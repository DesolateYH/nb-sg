import { describe, it, expect } from 'vitest'
import { duelAdvice } from '../shared/companion/duelAdvice'

describe('duelAdvice', () => {
  it('three verdicts', () => {
    expect(duelAdvice(200, 100)).toBe('优势')
    expect(duelAdvice(100, 200)).toBe('劣势')
    expect(duelAdvice(100, 100)).toBe('均势')
  })
  it('bad input gives empty', () => {
    expect(duelAdvice(NaN, 100)).toBe('')
    expect(duelAdvice(null, 100)).toBe('')
  })
})
