import { describe, it, expect } from 'vitest'
import { mentorAdvice } from '../shared/companion/mentorAdvice'
import { mentorTier } from '../shared/socialStanding'

describe('mentorAdvice', () => {
  it('matches mentor tier', () => {
    expect(mentorAdvice(5).tier).toBe(mentorTier(5))
    expect(mentorAdvice(20).canTeach).toBe(true)
  })
  it('bad level degrades', () => {
    expect(mentorAdvice(NaN).tier).toBe(mentorTier(0))
    expect(mentorAdvice(NaN).canTeach).toBe(false)
  })
})
