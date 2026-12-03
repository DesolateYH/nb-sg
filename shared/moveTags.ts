/**
 * 招式标签（纯派生，demo 自创的中文归类）。
 *
 * 技能页要让玩家一眼看出一招「打单体还是群攻、带不带持续伤害、会不会控制」。
 * 标签从 spec 的判定原型与 applies 里的状态效果现算，不另存一份表。
 * 标签顺序固定：先形状（单体/群攻/阵法），再效果（治疗/清除/持续伤害/控制/增益）。
 */
import { MOVES, type AttackSpec, type MoveDef } from './classes'
import { STATUSES, type StatusApply } from './status'
import type { ClassId } from './types'

const SINGLE: ReadonlySet<AttackSpec['kind']> = new Set(['targeted', 'projectile'])
const AOE: ReadonlySet<AttackSpec['kind']> = new Set(['self_aoe', 'ground_aoe', 'line_aoe', 'rain_field', 'burn_field'])
const FIELD: ReadonlySet<AttackSpec['kind']> = new Set(['arrow_field', 'trap_field', 'guard_field', 'burn_field', 'rain_field'])
const HEAL: ReadonlySet<AttackSpec['kind']> = new Set(['ally_heal', 'ally_area'])
const BUFF_SHAPE: ReadonlySet<AttackSpec['kind']> = new Set(['ally_buff', 'ally_area_buff', 'guard_field'])
const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

function appliesOf(spec: AttackSpec): StatusApply[] {
  return (spec as { applies?: StatusApply[] }).applies ?? []
}

/** 一招的标签列表。未知原型只返回空数组 */
export function moveTagsOf(m: MoveDef): string[] {
  const spec = m.spec
  if (!spec || typeof spec !== 'object') return []
  const tags: string[] = []
  if (SINGLE.has(spec.kind)) tags.push('单体')
  if (AOE.has(spec.kind)) tags.push('群攻')
  if (FIELD.has(spec.kind)) tags.push('阵法')
  if (HEAL.has(spec.kind)) tags.push('治疗')
  if (spec.kind === 'dispel') tags.push('清除')

  const apps = appliesOf(spec).filter((a) => a && hasOwn(STATUSES, a.id))
  const defs = apps.map((a) => STATUSES[a.id])
  if (defs.some((d) => d.effect === 'dot')) tags.push('持续伤害')
  if (defs.some((d) => d.harmful && (d.effect === 'moveMul' || d.effect === 'actionBlock'))) tags.push('控制')
  const isBuff = defs.some((d) => !d.harmful) || BUFF_SHAPE.has(spec.kind)
  if (isBuff && !HEAL.has(spec.kind) && spec.kind !== 'dispel') tags.push('增益')
  return tags
}

/** 按名字在某职业技能栏里找招式。找不到或职业非法返回 null */
export function findMoveByName(cls: ClassId, name: string): MoveDef | null {
  if (!hasOwn(MOVES, cls)) return null
  return MOVES[cls].moves.find((m) => m.name === name) ?? null
}
