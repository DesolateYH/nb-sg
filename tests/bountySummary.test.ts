import { describe, expect, it } from 'vitest'
import { bountySummary } from '../client/ui/bountyInfo'
import { BOUNTIES } from '../shared/bounty'

/**
 * 悬赏页没接单时的开头摘要。八张悬赏逐行铺开、够级的和不够级的混在一起，
 * 玩家得逐行看「接下」按钮亮没亮才知道现在能接几张。摘要把这件事说在前面。
 */

const eligible = (level: number) => Object.values(BOUNTIES).filter((b) => b.level <= level).length

describe('bountySummary', () => {
  it('手上有单时不补摘要（那张单自己就是全部信息）', () => {
    expect(bountySummary(1, true)).toBe('')
  })

  it('报出当前等级够接几张', () => {
    const s = bountySummary(1, false)
    expect(s).toContain(`可接 ${eligible(1)} 张`)
    expect(bountySummary(8, false)).toContain(`可接 ${eligible(8)} 张`)
  })

  it('等级一张都接不了时说清楚，不报 0 张的冷读数', () => {
    expect(bountySummary(0, false)).toContain('等级')
    expect(bountySummary(0, false)).not.toContain('可接 0 张')
  })

  it('坏等级退化成 0，不抛错也不产出 NaN', () => {
    expect(bountySummary(NaN, false)).toContain('等级')
    expect(bountySummary(-5, false)).toContain('等级')
  })
})
