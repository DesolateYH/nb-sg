/**
 * 减伤读数：防御值、减伤比例与实际承伤比例。复用 defense 的权威派生。
 */
import { defenseOf, mitigationOf } from '../defense'
import type { Attrs } from '../attrs'

export interface DefenseAdvice { defense: number; mitigation: number; taken: number }

export function defenseAdvice(attrs: unknown): DefenseAdvice {
  if (!attrs || typeof attrs !== 'object') return { defense: 0, mitigation: 0, taken: 0 }
  const defense = defenseOf(attrs as Attrs)
  const mitigation = mitigationOf(defense)
  return { defense, mitigation, taken: 1 - mitigation }
}

export function defenseAdviceText(attrs: unknown): string {
  const r = defenseAdvice(attrs)
  return `防御 ${r.defense} · 减伤 ${(r.mitigation * 100).toFixed(1)}%`
}
