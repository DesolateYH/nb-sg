/**
 * 待处理的帮会邀请（纯派生，邀请箱列表）。
 *
 * 复用 inviteValidity 判定有效期，只保留仍有效的邀请，按剩余天数从少到多排（快到期的在前），
 * 剩余天数相同按 id 升序。过期与发出日非法的邀请不列出。不进协议、不进存档。
 */
import { inviteValidity } from './guildInviteValidity'

export interface InviteRecord {
  id: string
  name: string
  sentDay: number
}

export interface OpenInvite {
  id: string
  name: string
  daysLeft: number
}

export function openInvites(
  invites: InviteRecord[] | null | undefined,
  today: number,
): OpenInvite[] {
  if (!Array.isArray(invites)) return []
  const out: OpenInvite[] = []
  for (const inv of invites) {
    if (typeof inv !== 'object' || inv === null) continue
    const v = inviteValidity(inv.sentDay, today)
    if (v.state !== 'valid') continue
    out.push({ id: inv.id, name: inv.name, daysLeft: v.daysLeft })
  }
  out.sort((a, b) => a.daysLeft - b.daysLeft || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  return out
}
