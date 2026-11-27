import { describe, it, expect } from 'vitest'
import { timeAdvice } from '../shared/companion/timeAdvice'
import { DAY_LENGTH_S, TICK_RATE } from '../shared/constants'

describe('timeAdvice', () => {
  it('four phases over a day', () => {
    expect(timeAdvice(0).phase).toBe('晨')
    expect(timeAdvice(TICK_RATE * 130).phase).toBe('昼')
    expect(timeAdvice(TICK_RATE * 250).phase).toBe('暮')
    expect(timeAdvice(TICK_RATE * 400).phase).toBe('夜')
    expect(timeAdvice(TICK_RATE * DAY_LENGTH_S).phase).toBe('晨')
  })
  it('bad tick gives empty', () => { expect(timeAdvice(NaN).phase).toBe('') })
})
