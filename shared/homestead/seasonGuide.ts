import { seasonLabel, seasonalCharmBonus } from './seasonDecor'
import type { HomesteadLayout } from './types'

/**
 * 家园面板的节令一行文案（demo 自创）。
 *
 * 有同行装饰就报出本季加成的装饰分；没有就指出该摆哪一行（与 seasonDecor 的
 * 春木夏火秋金冬水一一对应）。只拼装既有派生函数的结果，不另存状态。
 */

const ELEMENT_NAME = ['木', '火', '金', '水'] as const

export function seasonGuideLine(layout: HomesteadLayout | null | undefined, season: number): string {
  const label = seasonLabel(season)
  if (!label) return '节令未知'
  const bonus = seasonalCharmBonus(layout, season)
  if (bonus > 0) return `${label}季 · 同行装饰 +${bonus} 装饰分`
  return `${label}季 · 摆一件${ELEMENT_NAME[season]}行装饰可得节令加成`
}
