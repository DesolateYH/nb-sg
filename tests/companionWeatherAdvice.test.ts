import { describe, it, expect } from 'vitest'
import { weatherAdvice } from '../shared/companion/weatherAdvice'
import { weatherEffectAt } from '../shared/weatherEffect'

describe('weatherAdvice', () => {
  it('matches weather effect', () => {
    const a = weatherAdvice(0)
    expect(a.moveMul).toBe(weatherEffectAt(0).moveMul)
    expect(a.dmgTakenMul).toBe(weatherEffectAt(0).dmgTakenMul)
  })
  it('bad tick gives neutral', () => {
    const a = weatherAdvice(NaN)
    expect(a.moveMul).toBe(1)
    expect(a.dmgTakenMul).toBe(1)
  })
})
