/**
 * 邀请状态一行（纯派生，邀请条目右侧的小字）。
 *
 * 有效时写「还剩 N 天」，到期写「已过期」，发出日非法给空串。判定复用 inviteValidity。
 * 不进协议、不进存档。
 */
import { inviteValidity } from './guildInviteValidity'

export function inviteLine(sentDay: number, today: number): string {
  const v = inviteValidity(sentDay, today)
  if (v.state === 'valid') return `还剩 ${v.daysLeft} 天`
  if (v.state === 'expired') return '已过期'
  return ''
}
