/**
 * 升级路线读数：从当前等级到目标等级还差几级、累计多少经验。
 * 纯派生，复用 expCurve；⚠ 文案为 demo 自创。
 */
import { expToNextWith, EXP_CURVE_MAX_LEVEL, type ExpCurveName } from '../expCurve'

export interface LevelRoadmap { levels: number; exp: number }

const CURVES: readonly ExpCurveName[] = ['linear', 'gentle', 'steep']

/** 坏等级 / 反区间返回 0；目标等级夹到 1000 级上限 */
export function levelRoadmap(from: unknown, to: unknown, curve: unknown): LevelRoadmap {
  if (!Number.isSafeInteger(from) || !Number.isSafeInteger(to)) return { levels: 0, exp: 0 }
  const a = Math.min(EXP_CURVE_MAX_LEVEL, Math.max(1, from as number))
  const b = Math.min(EXP_CURVE_MAX_LEVEL, Math.max(1, to as number))
  if (b <= a) return { levels: 0, exp: 0 }
  const c: ExpCurveName = typeof curve === 'string' && (CURVES as readonly string[]).includes(curve)
    ? curve as ExpCurveName : 'linear'
  let exp = 0
  for (let i = a; i < b; i++) exp += expToNextWith(i, c)
  return { levels: b - a, exp: Number.isSafeInteger(exp) ? exp : 0 }
}

export function levelRoadmapText(from: unknown, to: unknown, curve: unknown): string {
  const r = levelRoadmap(from, to, curve)
  return r.levels > 0 ? `还差 ${r.levels} 级 · ${r.exp} 经验` : '已达目标等级'
}
