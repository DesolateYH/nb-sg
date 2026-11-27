import { describe, it, expect } from 'vitest'
import { chronicleAdvice } from '../shared/companion/chronicleAdvice'
import { timelineText } from '../shared/world/chronicleTimeline'

describe('chronicleAdvice', () => {
  it('matches timeline text', () => {
    expect(chronicleAdvice(0)).toBe(timelineText(0))
  })
  it('bad tick gives empty', () => { expect(chronicleAdvice(NaN)).toBe('') })
})
