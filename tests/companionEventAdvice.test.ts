import { describe, it, expect } from 'vitest'
import { eventAdvice } from '../shared/companion/eventAdvice'
import { worldEventCountdown } from '../shared/worldEventCountdown'

describe('eventAdvice', () => {
  it('matches countdown', () => {
    expect(eventAdvice(0).remain).toBe(worldEventCountdown(0))
    expect(eventAdvice(NaN).remain).toBe(worldEventCountdown(NaN))
  })
  it('text', () => { expect(eventAdvice(0).text).toContain('事件') })
})
