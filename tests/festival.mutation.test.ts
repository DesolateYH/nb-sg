import { describe, expect, it } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { festivalAt } from '../shared/festival'

describe('festival 变异硬化', () => {
  it('小数 tick 先向下取整再算时段：第 1 秒差半 tick 仍在第 0 秒，剩余 180 秒', () => {
    expect(festivalAt(TICK_RATE - 0.5)?.remainS).toBe(180)
  })
})
