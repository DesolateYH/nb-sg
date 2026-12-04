/**
 * 背包里一件装备穿上之后，相对身上同部位的变化：**纯函数**，不进协议。文案 demo 自创。
 *
 * 原来背包里的装备按钮只写「[穿]」，玩家得自己记住身上那件的数值再心算差多少。
 * 这里把差值直接算出来：空位只说穿上得到什么，替换时列每项属性的正负差。
 * 判据来自 shared/equip 的 EQUIPS 静态表，两端同值；身上的那件由调用方传入。
 */
import { PART_NAME, type EquipDef } from '../../shared/equip'
import { itemName } from '../../shared/items'

export function equipCompareLine(
  cand: EquipDef, worn: EquipDef | null, attrName: (key: string) => string,
): string {
  const keys = Object.keys(cand.bonus)
  if (worn) {
    for (const k of Object.keys(worn.bonus)) if (!keys.includes(k)) keys.push(k)
  }
  // Attrs 没有索引签名，经 unknown 中转才能按字符串键读（同 sumAttrs 的写法）
  const at = (d: EquipDef | null, k: string): number => {
    const b = (d?.bonus ?? {}) as unknown as Record<string, number | undefined>
    return b[k] ?? 0
  }

  if (worn === null) {
    const gains = keys
      .filter((k) => at(cand, k) !== 0)
      .map((k) => `${attrName(k)} +${at(cand, k)}`)
    return gains.length > 0
      ? `${PART_NAME[cand.part]}空着，穿上得 ${gains.join('、')}`
      : `${PART_NAME[cand.part]}空着，穿上没有加成`
  }

  const name = itemName(worn.id)
  const diffs = keys
    .map((k) => ({ k, d: at(cand, k) - at(worn, k) }))
    .filter((x) => x.d !== 0)
  if (diffs.length === 0) return `与身上的${name}加成相同`
  return `比身上的${name}：`
    + diffs.map((x) => `${attrName(x.k)} ${x.d > 0 ? '+' : ''}${x.d}`).join('、')
}
