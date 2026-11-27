import { describe, it, expect } from 'vitest'
import { festivalStoryAdvice } from '../shared/companion/festivalStoryAdvice'
import { festivalStory } from '../shared/world/festivalStory'

describe('festivalStoryAdvice', () => {
  it('matches story name', () => {
    expect(festivalStoryAdvice('doubleExp')).toBe(festivalStory('doubleExp')!.name)
    expect(festivalStoryAdvice('constructor')).toBe('')
  })
})
