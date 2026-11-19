import { bountyDone, type BountyState } from '../../shared/bounty'
import type { BagSummary } from './bagInfo'

/**
 * 菜单页签上的待办角标：**纯函数**，只从玩家已有状态现算，不进协议。
 *
 * 原来「悬赏够数可以交差」「有人邀我组队/切磋」这两件事只有把对应页翻开来
 * 才看得到 —— 而九页菜单没有默认停在那两页的理由，玩家会一遍遍错过。
 * 角标不替他做决定，只告诉他「这一页现在有事」。
 */
export interface MenuBadges {
  /** 悬赏页：手上那张已够数，回木牌就能交差 */
  bounty: boolean
  /** 组队页：有组队邀请或切磋邀战等着回应 */
  party: boolean
}

/**
 * 背包页角标：满包时亮。满了之后路上掉的东西捡不进来，而不翻背包就不知道。
 * 判据和 bagInfo.bagFillState 的「full」一致（used >= total）。
 */
export function bagFullBadgeOf(s: BagSummary): boolean {
  if (!s || !Number.isFinite(s.total) || !Number.isFinite(s.used)) return false
  return s.total > 0 && s.used >= s.total
}

/**
 * 打造页角标：站在铁匠炉前且至少有一件造得出来时才亮。和悬赏/组队那两颗
 * 一样，只告诉玩家「这一页现在有事」，不替他做决定。craftable 来自
 * craftSummary，坏读数按「造不了」处理。
 */
export function craftBadgeOf(craftable: number): boolean {
  return Number.isFinite(craftable) && craftable > 0
}

export function menuBadges(v: {
  bounty: BountyState | null
  invitedBy: string | null
  duelInvitedBy: string | null
} | null | undefined): MenuBadges {
  const out: MenuBadges = { bounty: false, party: false }
  if (!v || typeof v !== 'object') return out
  const b = v.bounty
  out.bounty = !!b && bountyDone(b)
  // 空串是「没人邀请」的另一种写法，不能当成真邀请
  out.party = !!(v.invitedBy || v.duelInvitedBy)
  return out
}
