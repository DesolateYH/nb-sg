/**
 * 家园待办清单（纯派生，家园页的「今天该做什么」）。
 *
 * 两项：有没有建筑能升级（复用 canUpgrade，逐栋判定）、有没有产出建筑该去收一收
 * （复用 isProducer，只看有没有产出建筑，不算成熟时间）。不进协议、不进存档。
 * 布局或家园等级非法时两项都不待办，不抛错。
 * ⚠ 两条待办的文案是 demo 自创。
 */
import { canUpgrade } from './upgrade'
import { isProducer } from './catalog'
import type { HomesteadLayout, PlacedBuilding } from './types'

export interface HomesteadChore {
  id: 'upgrade' | 'collect'
  text: string
  pending: boolean
}

export function homesteadChores(
  layout: HomesteadLayout | null | undefined,
  homeLevel: number,
): HomesteadChore[] {
  const buildings: PlacedBuilding[] =
    layout && Array.isArray(layout.buildings) ? layout.buildings : []
  const upgradeable = buildings.some((p) => canUpgrade(p, homeLevel).ok)
  const producers = buildings.some((p) => p && isProducer(p.id))
  return [
    {
      id: 'upgrade',
      text: upgradeable ? '有建筑可以升级' : '暂无可升级的建筑',
      pending: upgradeable,
    },
    {
      id: 'collect',
      text: producers ? '去收一收田里的产出' : '还没有产出建筑',
      pending: producers,
    },
  ]
}
