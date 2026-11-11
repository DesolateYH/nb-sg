import { describe, it, expect } from 'vitest'
import { questInnerPad } from '../client/ui/questBarLayout'

describe('questInnerPad 非有限 w', () => {
  it('非有限宽度返回 0', () => {
    expect(questInnerPad(NaN)).toBe(0)
    expect(questInnerPad(Infinity)).toBe(0)
  })
})
