import { describe, expect, it } from 'vitest'
import { inviteLine } from '../shared/guildInviteLine'
import { INVITE_VALID_DAYS } from '../shared/guildInviteValidity'

describe('guildInviteLine 邀请状态一行', () => {
  it('有效期内写剩余天数', () => {
    expect(inviteLine(10, 10)).toBe(`还剩 ${INVITE_VALID_DAYS} 天`)
    expect(inviteLine(10, 11)).toBe(`还剩 ${INVITE_VALID_DAYS - 1} 天`)
  })

  it('到期后写已过期', () => {
    expect(inviteLine(10, 10 + INVITE_VALID_DAYS)).toBe('已过期')
  })

  it('发出日非法时给空串，不显示', () => {
    expect(inviteLine(11, 10)).toBe('')
    expect(inviteLine(Number.NaN, 10)).toBe('')
  })
})
