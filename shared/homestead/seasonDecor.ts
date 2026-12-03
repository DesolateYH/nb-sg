import { buildingDef } from './catalog'
import type { HomesteadLayout, WuXing } from './types'

/**
 * 节令装饰加成（demo 自创）。
 *
 * 四季各对应一行五行：春木、夏火、秋金、冬水。本季五行相同的装饰，装饰分各多 +1，
 * 鼓励按季节换摆件。季节由调用方传入 0..3（0 = 春），两端各算各的。
 *
 * 纯派生：不进协议、不进存档，和风水、舒适度是同一套论证。
 */

export const SEASON_ELEMENTS: readonly WuXing[] = ['mu', 'huo', 'jin', 'shui']

const SEASON_NAMES = ['春', '夏', '秋', '冬'] as const

const validSeason = (v: unknown): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v < SEASON_ELEMENTS.length

export function seasonLabel(season: number): string {
  return validSeason(season) ? SEASON_NAMES[season] : ''
}

/** 本季同行装饰的额外装饰分。季节非法或布局为空时为 0 */
export function seasonalCharmBonus(layout: HomesteadLayout | null | undefined, season: number): number {
  if (!validSeason(season) || !layout || typeof layout !== 'object' || !Array.isArray(layout.buildings)) return 0
  const want = SEASON_ELEMENTS[season]
  let n = 0
  for (const p of layout.buildings) {
    if (!p || typeof p !== 'object') continue
    const d = buildingDef(p.id)
    if (d && d.category === 'decor' && d.element === want) n += 1
  }
  return n
}
