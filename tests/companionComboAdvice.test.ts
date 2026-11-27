import { describe, it, expect } from 'vitest'
import { comboAdvice, comboAdviceText } from '../shared/companion/comboAdvice'

describe('comboAdvice', () => {
  it('bonus caps at 1.2 and multiplies damage', () => {
    expect(comboAdvice(5, 100)).toEqual({ bonus: 1.2, total: 120 })
    expect(comboAdvice(1, 100).bonus).toBe(1)
  })
  it('bad input', () => {
    expect(comboAdvice(NaN, 100).bonus).toBe(1)
    expect(comboAdvice(3, NaN).total).toBe(0)
  })
  it('text', () => { expect(comboAdviceText(5)).toContain('连') })
  it('huge finite damage keeps total finite', () => {
    const r = comboAdvice(5, 1e308)
    expect(r.bonus).toBe(1.2)
    expect(Number.isFinite(r.total)).toBe(true)
  })
})
