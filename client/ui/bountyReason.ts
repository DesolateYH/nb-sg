/**
 * 悬赏木牌「接下 / 交差」按钮的禁用原因：**纯函数**，不进协议。
 * 空串 = 可以点；非空 = 按钮 title 上的那一句。文案均 demo 自创。
 *
 * 接下时等级与位置都可能不够，先说等级（那是角色本身的条件），再说位置。
 */

/** 接下一张悬赏：等级不够优先于「不在木牌前」。 */
export function bountyTakeBlockReason(level: number, needLevel: number, nearBoard: boolean): string {
  if (!Number.isFinite(level) || !Number.isFinite(needLevel)) return '悬赏数据不对，先别接'
  if (level < needLevel) return `需要 ${needLevel} 级（你 ${level} 级）`
  if (!nearBoard) return '要走到中心村的悬赏木牌前才能接'
  return ''
}

/** 交差：没够数先说没够数；够了但不在木牌前再说回木牌。 */
export function bountyClaimBlockReason(done: boolean, nearBoard: boolean): string {
  if (!done) return '还没够数，先去打够再来交差'
  if (!nearBoard) return '要回中心村的悬赏木牌前才能交差'
  return ''
}
