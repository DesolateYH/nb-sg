/**
 * 宠物出场定位：取当前等级四维属性里最高的一项，给出「物攻 / 法攻 / 守御 / 迅捷」标签。
 *
 * 属性来自 shared/pet.ts 的 petAttrsAtLevel（已含进化跳档），本模块不另存数值。
 * 并列时按固定顺序取先出现者（物理攻击 → 法术攻击 → 体质 → 敏捷）。
 * 分类维度与标签措辞都是 demo 自创，官方没有宠物定位表。
 * 计划调用方：宠物出战选择面板的定位徽章（尚未接线）。纯函数，不进协议、不进存档。
 */
import { isPetId, petAttrsAtLevel } from './pet'

export type PetCombatRole = 'wuli' | 'zhili' | 'tizhi' | 'minjie'

const ROLE_ORDER: readonly PetCombatRole[] = ['wuli', 'zhili', 'tizhi', 'minjie']

const ROLE_LABEL: Readonly<Record<PetCombatRole, string>> = Object.freeze({
  wuli: '物攻型',
  zhili: '法攻型',
  tizhi: '守御型',
  minjie: '迅捷型',
})

/** 未知 id 返回 null；等级非有限按一级处理（由 petAttrsAtLevel 负责） */
export function petCombatRole(
  id: unknown, level: number,
): { role: PetCombatRole; label: string } | null {
  if (!isPetId(id)) return null
  const attrs = petAttrsAtLevel(id, level)
  let best: PetCombatRole = ROLE_ORDER[0]
  for (const r of ROLE_ORDER) {
    if (attrs[r] > attrs[best]) best = r
  }
  return { role: best, label: ROLE_LABEL[best] }
}
