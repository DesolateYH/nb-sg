/**
 * 条件加成说明（纯派生，中文文案）。
 *
 * 招式 spec 上的 breakShield / lowHpBonus / highHpBonus / shieldBonus /
 * consumeStacks / lifesteal / forcedCritWhen 都是「满足某条件才多出来的效果」，
 * 玩家在技能页看不到这些条件。这里把每一条翻译成一行话，顺序固定。
 * 数值来自 spec 本身，不另写一份。
 */
import type { MoveDef } from './classes'
import { STATUSES, type StatusId } from './status'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)
const pct = (r: number): string => `${Math.round(r * 100)}%`
const statusName = (id: StatusId): string => (hasOwn(STATUSES, id) ? STATUSES[id].name : '')

interface Hooks {
  breakShield?: { bonus: number }
  lowHpBonus?: { threshold: number; bonus: number }
  highHpBonus?: { threshold: number; bonus: number }
  shieldBonus?: { perShield: number }
  consumeStacks?: { id: StatusId; dmgPerStack: number }
  lifesteal?: { id: StatusId; base: number; perStack: number }
  forcedCritWhen?: StatusId[]
}

/** 一招的条件加成说明，每条一行。没有条件加成返回空数组 */
export function bonusLinesOf(m: MoveDef): string[] {
  const s = m.spec as Hooks
  const out: string[] = []
  if (s.breakShield) out.push(`目标有护盾时直接击破，追加 ${s.breakShield.bonus} 点伤害`)
  if (s.lowHpBonus) out.push(`目标生命低于 ${pct(s.lowHpBonus.threshold)} 时追加 ${s.lowHpBonus.bonus} 点伤害`)
  if (s.highHpBonus) out.push(`目标生命高于 ${pct(s.highHpBonus.threshold)} 时追加 ${s.highHpBonus.bonus} 点伤害`)
  if (s.shieldBonus) out.push(`目标每点护盾追加 ${s.shieldBonus.perShield} 点伤害`)
  if (s.consumeStacks) {
    const c = s.consumeStacks
    out.push(`消耗目标身上的「${statusName(c.id)}」，每层追加 ${c.dmgPerStack} 点伤害`)
  }
  if (s.lifesteal) {
    const l = s.lifesteal
    out.push(`按目标身上「${statusName(l.id)}」的层数吸血，基础 ${pct(l.base)}，每层 +${pct(l.perStack)}`)
  }
  if (s.forcedCritWhen && s.forcedCritWhen.length > 0) {
    const names = s.forcedCritWhen.map((id) => `「${statusName(id)}」`).join('')
    out.push(`目标身上带有${names}之一时必定暴击`)
  }
  return out
}
