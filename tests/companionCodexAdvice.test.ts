import { describe, it, expect } from 'vitest'
import { codexAdvice } from '../shared/companion/codexAdvice'
import { codexProgress } from '../shared/codexProgress'

describe('codexAdvice', () => {
  it('bad input gives all-dark progress', () => {
    const a = codexAdvice(null)
    expect(a.lit).toBe(0)
    expect(a.percent).toBe(0)
    expect(a.total).toBe(codexProgress(null).total)
  })
})
