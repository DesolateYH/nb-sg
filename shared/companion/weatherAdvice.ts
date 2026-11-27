/**
 * 天气影响读数：移速与承伤倍率，复用 weatherEffectAt。
 */
import { weatherEffectAt } from '../weatherEffect'

export function weatherAdvice(tick: unknown): { moveMul: number; dmgTakenMul: number; text: string } {
  const e = weatherEffectAt(tick as number)
  return {
    moveMul: e.moveMul,
    dmgTakenMul: e.dmgTakenMul,
    text: `移速 ${e.moveMul.toFixed(2)} · 承伤 ${e.dmgTakenMul.toFixed(2)}`,
  }
}
