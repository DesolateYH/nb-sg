import { buildingDef, isDecor } from './catalog'
import type { HomesteadLayout, PlacedBuilding } from './types'

/**
 * 家具 / 装饰带来的舒适度。
 *
 * demo 自创的数值：装饰分按目录里的 charm 求和；四档舒适（简陋/整洁/
 * 雅致/宜居/仙居）每档 +50‰。摆满装饰最多 +200‰，和风水的 +200‰ 同量级 ——
 * 两条加成路线谁都不压过谁，玩家可以偏装修或偏风水。
 *
 * 纯派生：不进协议、不进存档。`totalBonusPermille` 把风水与舒适合成一个
 * 千分比，直接喂给 production 的加成入口，避免各处各加一遍。
 */

const THRESHOLDS = [0, 1, 4, 7, 11] as const
const LABELS = ['简陋', '整洁', '雅致', '宜居', '仙居'] as const

const validInt = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0
const validNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** 装饰分：只数目录里 category=decor 的条目。坏条目跳过 */
export function charmScore(layout: HomesteadLayout | null | undefined): number {
  if (!layout || typeof layout !== 'object' || !Array.isArray(layout.buildings)) return 0
  let total = 0
  for (const p of layout.buildings) {
    if (!p || typeof p !== 'object' || !isDecor(p.id)) continue
    const charm = buildingDef(p.id)!.charm
    if (typeof charm === 'number' && Number.isFinite(charm)) total += charm
  }
  return total
}

/** 装饰分 → 舒适档位 0..4。坏输入退化为 0 */
export function comfortTier(charm: number): number {
  if (!validInt(charm)) return 0
  let tier = 0
  for (let i = 0; i < THRESHOLDS.length; i++) if (charm >= THRESHOLDS[i]) tier = i
  return tier
}

/** 档位加成千分比：每档 +50‰，封顶 1200‰ */
export function comfortPermille(tier: number): number {
  if (!validInt(tier)) return 1000
  return 1000 + Math.min(tier, LABELS.length - 1) * 50
}

export function comfortLabel(tier: number): string {
  if (!validInt(tier)) return LABELS[0]
  return LABELS[Math.min(tier, LABELS.length - 1)]
}

/**
 * 风水 + 舒适合成单一加成。以 1000‰ 为中性，两边超出/不足的部分相加，
 * 封顶 [500, 1500]。坏输入按「那一路中性」处理，不让一条坏数据吃掉另一条。
 */
export function totalBonusPermille(fengshui: number, comfort: number): number {
  const f = validNum(fengshui) ? fengshui : 1000
  const c = validNum(comfort) ? comfort : 1000
  return Math.max(500, Math.min(f + c - 1000, 1500))
}

export interface ComfortDetail {
  charm: number
  tier: number
  permille: number
  label: string
}

export function comfortDetail(layout: HomesteadLayout | null | undefined): ComfortDetail {
  const charm = charmScore(layout)
  const tier = comfortTier(charm)
  return { charm, tier, permille: comfortPermille(tier), label: comfortLabel(tier) }
}
