/**
 * 组队页「邀请 / 切磋」按钮的禁用原因：**纯函数**，不进协议。
 * 空串 = 可以点。判据与 Menu.ts 的 canInvite / duelFoe 条件一致。
 * 文案均 demo 自创。
 */

/** 邀请：空队可以邀；有人的队伍只要没到上限就可以邀。 */
export function inviteBlockReason(partySize: number, partyMax: number): string {
  if (!Number.isFinite(partySize) || !Number.isFinite(partyMax)
    || partySize < 0 || partyMax < 1) {
    return '组队数据不对，先别邀'
  }
  if (partySize === 0 || partySize < partyMax) return ''
  return `队伍满了（最多 ${partyMax} 人）`
}

/** 切磋：只要自己正在切磋（传入对手名），就不能再邀战。空名字退回通用说法。 */
export function duelBlockReason(foeName: string | null): string {
  if (foeName === null) return ''
  return foeName ? `正在和 ${foeName} 切磋，先分出胜负` : '你正在切磋中，先分出胜负'
}
