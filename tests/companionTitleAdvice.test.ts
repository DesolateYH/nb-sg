import { describe, it, expect } from 'vitest'
import { titleAdvice, titleAdviceText } from '../shared/companion/titleAdvice'
import { milestoneAt } from '../shared/milestone'

describe('titleAdvice', () => {
  it('title at exact milestone', () => {
    expect(titleAdvice(20)).toBe(milestoneAt(20)!.title)
    expect(titleAdvice(19)).toBe('')
  })
  it('bad level gives empty', () => { expect(titleAdvice(NaN)).toBe('') })
  it('text', () => { expect(titleAdviceText(20)).toContain('称号') })
})
