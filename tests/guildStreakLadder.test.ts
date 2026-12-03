import { describe, expect, it } from 'vitest'
import { streakLadderLines } from '../shared/guildStreakLadder'

describe('guildStreakLadder 连捐称号阶梯说明', () => {
  it('每一档一行，从低到高排，写明连捐天数门槛', () => {
    expect(streakLadderLines()).toEqual([
      '连捐三日：连捐 3 天起',
      '一周不辍：连捐 7 天起',
      '恒心之人：连捐 30 天起',
    ])
  })
})
