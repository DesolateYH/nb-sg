/**
 * 蓄气分档表（纯派生，demo 自创口径）。
 *
 * shared/castBonus.ts 给出「蓄 t 秒后的倍率」。玩家想知道「蓄到几秒最划算」，
 * 只看一个倍率不直观，这里把 0、半程、满蓄三档的倍率与伤害列成表，供技能页
 * 蓄气提示使用。档位数量固定为三档，不做成可配置。
 */
import { castBonusDamage, castDamageMultiplier } from './castBonus'

export interface ChargeRow {
  /** 蓄气秒数 */
  seconds: number
  /** 该蓄气时长下的伤害倍率 */
  mul: number
  /** 以 base 为基础伤害，该档的实际伤害（已取整） */
  damage: number
}

/** 无蓄气的招式只返回一档（0 秒）；有蓄气则返回 0、半程、满蓄三档 */
export function castChargeTable(castTime: number, base: number): ChargeRow[] {
  const t = Number.isFinite(castTime) && castTime > 0 ? castTime : 0
  const seconds = t > 0 ? [0, t / 2, t] : [0]
  return seconds.map((s) => ({
    seconds: s,
    mul: castDamageMultiplier(s),
    damage: castBonusDamage(base, s),
  }))
}

/** 技能页的一行蓄气提示：满蓄与半蓄各多少秒、伤害倍率几何。无蓄气返回「无需蓄气」 */
export function castAdviceLine(castTime: number): string {
  const rows = castChargeTable(castTime, 1)
  if (rows.length < 2) return '无需蓄气'
  const [, half, full] = rows
  const mul = (r: ChargeRow): string => String(Number(r.mul.toFixed(2)))
  const sec = (s: number): string => String(Number(s.toFixed(2)))
  return `蓄满 ${sec(full.seconds)} 秒伤害 ×${mul(full)}，半蓄 ${sec(half.seconds)} 秒 ×${mul(half)}`
}
