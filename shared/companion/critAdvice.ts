/**
 * 暴击读数：暴击率与倍率，复用 crit 的权威派生；坏属性退零。
 */
import { critRateOf, critMultiplierOf } from '../crit'
import type { Attrs } from '../attrs'

export function critAdvice(attrs: unknown): { rate: number; mult: number } {
  if (!attrs || typeof attrs !== 'object') return { rate: 0, mult: 0 }
  const a = attrs as Attrs
  return { rate: critRateOf(a), mult: critMultiplierOf(a) }
}

export function critAdviceText(attrs: unknown): string {
  const r = critAdvice(attrs)
  return `暴击 ${(r.rate * 100).toFixed(1)}% · 倍率 ${r.mult.toFixed(2)}`
}
