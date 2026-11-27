import { describe, it, expect } from 'vitest'
import { festivalAdvice } from '../shared/companion/festivalAdvice'
import { festivalAt, festivalExpMul } from '../shared/festival'

describe('festivalAdvice', () => {
  it('matches festival at tick zero', () => {
    const a = festivalAdvice(0)
    const f = festivalAt(0)
    expect(a.name).toBe(f ? f.name : '')
    expect(a.expMul).toBe(festivalExpMul(0))
  })
  it('bad tick gives empty', () => { expect(festivalAdvice(NaN).name).toBe('') })
})
