/**
 * 帮会邀请有效期（纯派生，邀请列表里的「还剩几天」）。
 *
 * 以发出日序号与今天的日序号现算：发出当天起算，满 INVITE_VALID_DAYS 天即失效。
 * 发出日在今天之后或日序号非法，给 invalid，不猜。不进协议、不进存档。
 * ⚠ 有效期 3 天是 demo 自创。
 */

/** 邀请有效天数。⚠ demo 自创 */
export const INVITE_VALID_DAYS = 3

export interface InviteValidity {
  state: 'valid' | 'expired' | 'invalid'
  daysLeft: number
}

export function inviteValidity(sentDay: number, today: number): InviteValidity {
  if (!Number.isSafeInteger(sentDay) || !Number.isSafeInteger(today) || sentDay > today) {
    return { state: 'invalid', daysLeft: 0 }
  }
  const elapsed = today - sentDay
  if (elapsed >= INVITE_VALID_DAYS) return { state: 'expired', daysLeft: 0 }
  return { state: 'valid', daysLeft: INVITE_VALID_DAYS - elapsed }
}
