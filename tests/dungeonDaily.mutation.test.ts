import { describe, expect, it } from 'vitest'
import { DUNGEON_DAILY_LIMIT, dailyRemaining } from '../shared/dungeonDaily'

describe('dungeonDaily 变异硬化', () => {
  it('小数趟数向下截断：1.5 趟按 1 趟算，剩余 上限−1（不进位成 2 趟）', () => {
    expect(dailyRemaining({ dayKey: 'd', runs: 1.5 }, 'd')).toBe(DUNGEON_DAILY_LIMIT - 1)
  })
})
