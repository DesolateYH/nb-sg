import { describe, expect, it } from 'vitest'
import { INVITE_VALID_DAYS, inviteValidity } from '../shared/guildInviteValidity'

describe('guildInviteValidity 帮会邀请有效期', () => {
  it('发出当天起算，有效期内给出剩余天数', () => {
    expect(inviteValidity(10, 10)).toEqual({ state: 'valid', daysLeft: INVITE_VALID_DAYS })
    expect(inviteValidity(10, 12)).toEqual({ state: 'valid', daysLeft: INVITE_VALID_DAYS - 2 })
  })

  it('到期当天及以后为 expired，剩余天数归零', () => {
    const due = 10 + INVITE_VALID_DAYS
    expect(inviteValidity(10, due)).toEqual({ state: 'expired', daysLeft: 0 })
    expect(inviteValidity(10, due + 5)).toEqual({ state: 'expired', daysLeft: 0 })
  })

  it('发出日在今天之后，或日序号非法，给 invalid', () => {
    expect(inviteValidity(11, 10)).toEqual({ state: 'invalid', daysLeft: 0 })
    expect(inviteValidity(Number.NaN, 10)).toEqual({ state: 'invalid', daysLeft: 0 })
    expect(inviteValidity(10, 1.5)).toEqual({ state: 'invalid', daysLeft: 0 })
  })

  it('有效期取 3 天（demo 自创）', () => {
    expect(INVITE_VALID_DAYS).toBe(3)
  })
})
