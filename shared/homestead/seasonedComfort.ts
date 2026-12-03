import { comfortLabel, comfortPermille, comfortTier, charmScore, type ComfortDetail } from './comfort'
import { seasonalCharmBonus } from './seasonDecor'
import type { HomesteadLayout } from './types'

/**
 * 带节令加成的舒适度（demo 自创）。
 *
 * 本季同行装饰的额外装饰分先并入装饰分，再走既有的档位、千分比与文案。
 * 不改 comfort.ts 的任何既有行为：基础舒适度仍是 comfortDetail，这里只是
 * 在装饰分上加一项节令修正，让节令摆件真正影响舒适档位。
 *
 * 纯派生：不进协议、不进存档。
 */
export function seasonedComfortDetail(layout: HomesteadLayout | null | undefined, season: number): ComfortDetail {
  const charm = charmScore(layout) + seasonalCharmBonus(layout, season)
  const tier = comfortTier(charm)
  return { charm, tier, permille: comfortPermille(tier), label: comfortLabel(tier) }
}
