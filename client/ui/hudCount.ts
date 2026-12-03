/**
 * HUD 上整数读数的千分位写法。**纯函数**，不碰 Phaser / DOM。
 *
 * 为什么要：五铢动辄七八位数（「五铢 1234567」），一眼数不清量级；加千分位后
 * 「1,234,567」能直接读出百万级。只改显示、不改数值，买卖判定仍用原数。
 *
 * 口径：小数向下取整（和 HUD 其它整数读数一致）；超出安全整数的大数用 BigInt
 * 精确展开，不走科学计数法；非有限或负数印「—」，不印 NaN / Infinity。
 */
export function groupedCount(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '—'
  const digits = BigInt(Math.floor(n)).toString()
  // 从右往左每三位一组：先把长度补到 3 的倍数，再按组切开拼接
  const head = digits.length % 3 || 3
  const groups = [digits.slice(0, head)]
  for (let i = head; i < digits.length; i += 3) groups.push(digits.slice(i, i + 3))
  return groups.join(',')
}

/** 「当前 / 上限」的读数，两边都按千分位写。HUD 的血量与经验都是这个形状 */
export function groupedPair(cur: number, max: number): string {
  return `${groupedCount(cur)} / ${groupedCount(max)}`
}
