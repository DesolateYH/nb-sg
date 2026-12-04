import { describe, expect, it } from 'vitest'
import { seasonGrant } from '../shared/arenaReward'

describe('赛季结算：没有段位时名次金币照发，称号留空', () => {
  it('积分非有限（无段位）的第 1 名仍拿到名次金币 1000', () => {
    expect(seasonGrant(1, NaN)).toEqual({ coins: 1000, title: '' })
  })

  it('无段位的第 4 名拿到 200 名次金币，不因缺段位被清零', () => {
    expect(seasonGrant(4, Infinity)).toEqual({ coins: 200, title: '' })
  })
})
