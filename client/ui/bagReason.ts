/**
 * 背包格子按钮的禁用原因：**纯函数**，不进协议。空串 = 可以点。文案 demo 自创。
 * 判据与 Menu.ts 的背包格一致：装备走穿戴（等级锁），消耗品走使用，其余灰掉。
 */

/** 穿戴装备：等级不够点名需要的等级。 */
export function equipBlockReason(level: number, needLevel: number): string {
  if (!Number.isFinite(level) || !Number.isFinite(needLevel) || needLevel < 0) {
    return '装备读数不对，先别穿'
  }
  if (level >= needLevel) return ''
  return `需要 ${needLevel} 级才能穿（你 ${level} 级）`
}

/**
 * 卸下身上的装备：脱下来要占背包一格（装备不可堆叠），格子满了就脱不下来。
 * 判据与 server/net.ts 的 handleUnequip 一致；读数坏了不放行，与 equipBlockReason 同口径。
 */
export function unequipBlockReason(used: number, total: number): string {
  if (!Number.isFinite(used) || !Number.isFinite(total) || used < 0 || total <= 0) {
    return '背包读数不对，先别卸'
  }
  if (used >= total) return '背包已满，脱不下来：先腾出一格'
  return ''
}

/** 直接使用一格物品：只有消耗品能用。switch 是严格相等，原型链键落到 default。 */
export function useBlockReason(kind: string): string {
  switch (kind) {
    case 'consumable': return ''
    case 'material': return '材料不能直接用，留着打造'
    case 'currency': return '五铢不能用，留着买东西'
    case 'equip': return '这是装备，要穿戴，不是用'
    default: return '这格东西读不出来，先别点'
  }
}
