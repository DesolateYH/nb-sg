/**
 * 套装进度：列出当前穿齐的套装名与额外加成。复用 EQUIP_SETS / setBonusOf。
 */
import { EQUIP_SETS, setBonusOf } from '../equipEffect'
import { ZERO_ATTRS, type Attrs } from '../attrs'
import type { Equipped, EquipPart } from '../equip'

export function equipSetAdvice(equipped: unknown): { names: string[]; bonus: Attrs } {
  if (!equipped || typeof equipped !== 'object') return { names: [], bonus: { ...ZERO_ATTRS } }
  const e = equipped as Equipped
  const names = EQUIP_SETS
    .filter((s) => Object.entries(s.pieces).every(([part, id]) => e[part as EquipPart] === id))
    .map((s) => s.name)
  return { names, bonus: setBonusOf(e) }
}
