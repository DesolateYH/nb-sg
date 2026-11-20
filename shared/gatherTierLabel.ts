import { gatherTierName, gatherTierOf } from './gatherTier'
import type { ItemId } from './types'

/**
 * 采集点档位文案。
 *
 * 档位（shared/gatherTier）已经能从采集点坐标现算出来，但「一阶」这种光秃秃的
 * 词单摆在图例上没人知道说的是什么。这里把它拼成一句能直接画的话：
 *「一阶 · 采集」。两处（地图图例、采集提示）共用一处文案，改了措辞不会漂移。
 *
 * ⚠ 措辞是 demo 自创：官方没有采集物分级，见 gatherTier 的说明。
 */
export function gatherTierLabel(item: ItemId): string {
  if (typeof item !== 'string') return ''
  const name = gatherTierName(gatherTierOf(item))
  return name === '' ? '' : `${name} · 采集`
}
