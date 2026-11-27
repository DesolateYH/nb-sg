import { describe, it, expect } from 'vitest'
import { socialSummaryAdvice } from '../shared/companion/socialSummaryAdvice'
import { summaryText } from '../shared/socialSummary'
import { standingTitle } from '../shared/socialStanding'

describe('socialSummaryAdvice', () => {
  it('matches summary text', () => {
    expect(socialSummaryAdvice(10, 100)).toBe(summaryText(10, 100))
  })
  it('bad inputs degrade to lowest', () => {
    expect(socialSummaryAdvice(NaN, NaN)).toContain(standingTitle(0))
  })
})
