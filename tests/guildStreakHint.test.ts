import { describe, expect, it } from 'vitest'
import { streakHint } from '../shared/guildStreakHint'

describe('guildStreakHint 连捐下一档提示', () => {
  it('还没到第一档时，告诉玩家再连捐几天', () => {
    expect(streakHint(0)).toBe('再连捐 3 天可得「连捐三日」')
    expect(streakHint(2)).toBe('再连捐 1 天可得「连捐三日」')
  })

  it('已到某档时，指向下一档还差几天', () => {
    expect(streakHint(3)).toBe('再连捐 4 天可得「一周不辍」')
    expect(streakHint(29)).toBe('再连捐 1 天可得「恒心之人」')
  })

  it('到达最高档后不再指向下一档', () => {
    expect(streakHint(30)).toBe('已得「恒心之人」')
    expect(streakHint(90)).toBe('已得「恒心之人」')
  })

  it('非法连捐天数给空串', () => {
    expect(streakHint(Number.NaN)).toBe('')
    expect(streakHint(-1)).toBe('')
  })
})
