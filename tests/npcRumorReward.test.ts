import { describe, it, expect } from 'vitest'
import {
  REWARDS, rewardOf, rewardLine, claimReward, isRewarded, rewardRumors,
} from '../shared/rumor/npcRumorReward'

describe('传闻报酬', () => {
  it('每条传闻都有报酬', () => {
    expect(Object.keys(REWARDS).length).toBeGreaterThan(0)
    for (const r of Object.values(REWARDS)) {
      expect(r.wuzhu).toBeGreaterThan(0)
      expect(r.rep).toBeGreaterThan(0)
    }
  })

  it('rewardOf 按传闻取副本，未知给 null', () => {
    const id = rewardRumors()[0]
    const got = rewardOf(id)!
    expect(got).toEqual(REWARDS[id])
    got.wuzhu = -1
    expect(rewardOf(id)!.wuzhu).not.toBe(-1)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(rewardOf(bad)).toBeNull()
      expect(rewardLine(bad)).toBe('')
      expect(claimReward(bad)).toEqual({ wuzhu: 0, rep: 0 })
      expect(isRewarded(bad)).toBe(false)
    }
  })

  it('rewardRumors 列全部传闻', () => {
    expect(rewardRumors().length).toBe(Object.keys(REWARDS).length)
  })

  it('claimReward 返回该传闻的报酬', () => {
    const id = rewardRumors()[0]
    expect(claimReward(id)).toEqual(REWARDS[id])
  })

  it('isRewarded / rewardLine 守门', () => {
    const id = rewardRumors()[0]
    expect(isRewarded(id)).toBe(true)
    expect(isRewarded('nope')).toBe(false)
    expect(rewardLine(id)).toContain(String(REWARDS[id].wuzhu))
  })
})
