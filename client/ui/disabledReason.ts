/**
 * 菜单按钮「为什么现在点不了」的纯数据：**纯函数**，只读传入的快照，不进协议。
 *
 * 按钮被禁用时玩家只看到一个灰色按钮，不知道缺的是钱、等级还是位置。
 * 这里给出一句原因，由 Menu 挂到按钮的 title 上。返回空串 = 可以点，无需解释。
 * 文案与判据均 demo 自创，判据和 Menu.ts 里对应的 disabled 条件保持一致。
 */

/** 货郎「买 N 个」：五铢够付 N 个时返回空串，否则点名要多少、你有多少。 */
export function buyBlockReason(wuzhu: number, price: number, count: number): string {
  const bad = '价钱读数不对，先别买'
  if (![wuzhu, price, count].every(Number.isFinite) || price < 0 || count < 1) return bad
  const total = price * count
  if (!Number.isFinite(total)) return bad
  if (wuzhu >= total) return ''
  return `五铢不够（买 ${count} 个要 ${total}，你有 ${wuzhu}）`
}
