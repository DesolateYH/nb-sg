/**
 * 招式定位（demo 自创的中文归类）。
 *
 * 判定原型（AttackSpec.kind）有十几种，玩家在技能页只需要知道「这招是打人、
 * 治疗、还是给队友加东西」。这里给每种原型一个中文名与一个大类，并汇总
 * 一个职业的招式结构。纯派生，不进协议。
 */
import { MOVES, type AttackSpec } from './classes'
import type { ClassId } from './types'

export type MoveRole = '伤害' | '治疗' | '辅助'

/**
 * 每种原型的中文名。Record 穷举所有 kind：新增原型时 tsc 会逼你补上这里，
 * 不会出现「技能页显示 undefined」。
 */
const KIND_LABEL: Record<AttackSpec['kind'], string> = {
  targeted: '单体',
  projectile: '弹道',
  self_aoe: '身边群攻',
  ground_aoe: '落点群攻',
  line_aoe: '直线群攻',
  ally_area: '群体治疗',
  ally_buff: '单体增益',
  ally_heal: '单体治疗',
  ally_area_buff: '群体增益',
  arrow_field: '自动阵法',
  trap_field: '陷阱',
  guard_field: '守护阵法',
  burn_field: '燃烧阵法',
  rain_field: '箭雨阵法',
  dispel: '清除异常',
}

const ROLE_OF: Record<AttackSpec['kind'], MoveRole> = {
  targeted: '伤害',
  projectile: '伤害',
  self_aoe: '伤害',
  ground_aoe: '伤害',
  line_aoe: '伤害',
  arrow_field: '伤害',
  trap_field: '伤害',
  burn_field: '伤害',
  rain_field: '伤害',
  ally_heal: '治疗',
  ally_area: '治疗',
  ally_buff: '辅助',
  ally_area_buff: '辅助',
  guard_field: '辅助',
  dispel: '辅助',
}

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** 原型的中文名。非法原型返回空串，不抛错 */
export function moveKindLabelOf(spec: AttackSpec): string {
  if (!spec || typeof spec !== 'object' || !hasOwn(KIND_LABEL, spec.kind)) return ''
  return KIND_LABEL[spec.kind]
}

/** 招式大类：伤害 / 治疗 / 辅助。非法原型按伤害处理（技能页宁可多列不漏列） */
export function moveRoleOf(spec: AttackSpec): MoveRole {
  if (!spec || typeof spec !== 'object' || !hasOwn(ROLE_OF, spec.kind)) return '伤害'
  return ROLE_OF[spec.kind]
}

/**
 * 一个职业的招式结构，如「伤害 7 · 治疗 0 · 辅助 0」。
 * 只数技能栏（moves），不算普攻。未知职业返回空串。
 */
export function classShapeSummary(cls: ClassId): string {
  if (!hasOwn(MOVES, cls)) return ''
  const count: Record<MoveRole, number> = { 伤害: 0, 治疗: 0, 辅助: 0 }
  for (const m of MOVES[cls].moves) count[moveRoleOf(m.spec)] += 1
  return `伤害 ${count.伤害} · 治疗 ${count.治疗} · 辅助 ${count.辅助}`
}
