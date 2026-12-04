import { describe, expect, it } from 'vitest'
import { nextGuildActivity } from '../shared/guildCalendar'

describe('guildCalendar 变异硬化', () => {
  it('日历以 7 天为一周期：第 d 天与第 d+7 天的下一项活动相同', () => {
    for (let d = 0; d < 7; d++) {
      expect(nextGuildActivity(d + 7)).toEqual(nextGuildActivity(d))
    }
  })
})
