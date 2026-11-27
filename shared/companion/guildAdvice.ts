/**
 * 帮会加成读数：技能等级表换成属性与 HP 收益，复用 guildBonuses。
 */
import { guildBonusAttrs, guildBonusHp, guildBonusText } from '../guildBonuses'

export function guildAdvice(levels: unknown) {
  const l = levels && typeof levels === 'object' && !Array.isArray(levels)
    ? levels as Record<string, number> : null
  return { attrs: guildBonusAttrs(l), hp: guildBonusHp(l), text: guildBonusText(l) }
}

export function guildAdviceText(levels: unknown): string {
  return `帮会：${guildAdvice(levels).text}`
}
