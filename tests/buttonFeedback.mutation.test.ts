import { describe, expect, it } from 'vitest'
import { pressScale } from '../client/ui/buttonFeedback'

describe('pressScale — 变异硬化（零时长是坏读数）', () => {
  it('回弹时长为 0 时不做回弹，直接给 1（不印 0.94 的按下态）', () => {
    expect(pressScale(0, 0)).toBe(1)
  })
})
