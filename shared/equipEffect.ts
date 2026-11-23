/**
 * 装备套装效果。
 *
 * QQ三国 官方有完整的装备品质体系（reference §4.5），但没公布本 demo 这几件
 * 汉末兵甲之间的「套装加成」。下面是 **demo 自创**：同套两件/三件给一点额外
 * 属性，让「攒齐一套」成为比散穿更明确的培养目标。
 *
 * 纯数据、不进协议：套装从 Equipped 现算，与 equipBonus 叠加，
 * 调用方（人物页/战斗结算）拿 totalEquipBonus 即可，不改既有单件加成。
 */

import { ZERO_ATTRS, sumAttrs, type Attrs } from './attrs'
import { equipBonus, type EquipPart, type Equipped } from './equip'

export interface EquipSet {
  name: string
  /** 要穿齐的部位 → itemId */
  pieces: Partial<Record<EquipPart, string>>
  bonus: Attrs
}

/** 套装目录。demo 自创的三组，覆盖物理/法术/打造三条路线 */
export const EQUIP_SETS: readonly EquipSet[] = [
  {
    name: '精铁',
    pieces: { weapon: 'jingtiedao', armor: 'pijia' },
    bonus: { wuli: 5, zhili: 0, tizhi: 0, minjie: 0 },
  },
  {
    name: '桃木',
    pieces: { weapon: 'taomuzhang', armor: 'bujia' },
    bonus: { wuli: 0, zhili: 5, tizhi: 0, minjie: 0 },
  },
  {
    name: '玄石',
    pieces: { weapon: 'chitiezhongjian', armor: 'xuanshihuxin', accessory: 'yupei' },
    bonus: { wuli: 12, zhili: 0, tizhi: 3, minjie: 0 },
  },
]

/** 当前穿齐的套装额外加成。没穿齐时为全零，老存档/脏输入也不抛错 */
export function setBonusOf(equipped: Equipped): Attrs {
  if (!equipped || typeof equipped !== 'object') return { ...ZERO_ATTRS }
  let out: Attrs = { ...ZERO_ATTRS }
  for (const set of EQUIP_SETS) {
    const complete = (Object.keys(set.pieces) as EquipPart[])
      .every((part) => equipped[part] === set.pieces[part])
    if (complete) out = sumAttrs(out, set.bonus)
  }
  return out
}

/** 单件加成 + 套装加成。漏传装备时等于没穿，逐位为零 */
export function totalEquipBonus(equipped: Equipped): Attrs {
  return sumAttrs(equipBonus(equipped), setBonusOf(equipped))
}
