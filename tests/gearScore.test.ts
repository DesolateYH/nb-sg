import { describe, expect, it } from 'vitest'
import { gearScoreOf, gearScoreTier } from '../shared/gearScore'
import { emptyEquipped, type Equipped } from '../shared/equip'

const wear = (w: Equipped['weapon'], a: Equipped['armor'], c: Equipped['accessory']): Equipped =>
  ({ weapon: w, armor: a, accessory: c })

describe('战力评分：从已穿装备汇总可比读数（demo 自创）', () => {
  it('空装备评分为 0', () => {
    expect(gearScoreOf(emptyEquipped())).toBe(0)
    expect(gearScoreOf(null as unknown as Equipped)).toBe(0)
  })

  it('穿得越好评分越高，严格升级不降分', () => {
    const low = gearScoreOf(wear('tiejian', 'bujia', null))
    const high = gearScoreOf(wear('jingtiedao', 'pijia', 'yupei'))
    expect(high).toBeGreaterThan(low)
    expect(gearScoreOf(wear('jingtiedao', 'bujia', null))).toBeGreaterThanOrEqual(low)
  })

  it('套装额外加分', () => {
    const noSet = gearScoreOf(wear('jingtiedao', 'bujia', null))
    const withSet = gearScoreOf(wear('jingtiedao', 'pijia', null))
    expect(withSet).toBeGreaterThan(noSet)
  })

  it('评分档位随分数提升', () => {
    expect(gearScoreTier(0)).toBe('粗糙')
    expect(gearScoreTier(1000)).toBe('精良')
    expect(gearScoreTier(10000)).toBe('卓越')
  })
})
