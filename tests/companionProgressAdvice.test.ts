import { describe, it, expect } from 'vitest'
import { progressAdvice } from '../shared/companion/progressAdvice'
import { explorationProgress } from '../shared/explorationProgress'

describe('progressAdvice', () => {
  it('matches exploration progress', () => {
    const p = progressAdvice([])
    expect(p.percent).toBe(explorationProgress([]).percent)
    expect(p.got).toBe(0)
  })
  it('bad visited treated as empty', () => {
    expect(progressAdvice(null).got).toBe(0)
    expect(progressAdvice('constructor').percent).toBe(0)
  })
})
