import { describe, it, expect } from 'vitest'
import { menuBadges } from '../client/ui/menuBadges'
import type { BountyId, BountyState } from '../shared/bounty'

const base = {
  bounty: null as BountyState | null,
  invitedBy: null as string | null,
  duelInvitedBy: null as string | null,
}

describe('menuBadges', () => {
  it('悬赏打够数时给「悬赏」页上角标 —— 不用逐页翻开才知道能交差', () => {
    expect(menuBadges({ ...base, bounty: { id: 'zhuyeqing' as BountyId, killed: 5 } }).bounty)
      .toBe(true)
    expect(menuBadges({ ...base, bounty: { id: 'zhuyeqing' as BountyId, killed: 2 } }).bounty)
      .toBe(false)
    expect(menuBadges(base).bounty).toBe(false)
  })

  it('组队邀请与切磋邀战都给「组队」页上角标', () => {
    expect(menuBadges({ ...base, invitedBy: 'p1' }).party).toBe(true)
    expect(menuBadges({ ...base, duelInvitedBy: 'p2' }).party).toBe(true)
    expect(menuBadges(base).party).toBe(false)
    expect(menuBadges({ ...base, invitedBy: '', duelInvitedBy: '' }).party).toBe(false)
  })

  it('坏输入不炸，坏悬赏 id 不算可交差', () => {
    expect(menuBadges({ ...base, bounty: null }).bounty).toBe(false)
    expect(menuBadges({ ...base, bounty: { id: 'nope' as BountyId, killed: 99 } }).bounty)
      .toBe(false)
    expect(menuBadges(null as never)).toEqual({ bounty: false, party: false })
  })
})
