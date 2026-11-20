import type { ItemId } from './types'

/**
 * 采集档位色号 —— 世界地图上按档位给采集点着色的纯数据。
 *
 * 采集物已有各自的色（client/ui/worldMap 的 NODE_COLOR），这里按档位再给
 * 一套色号，供「按档位着色」的图例/标记复用。档位从 gatherTier 派生，色号
 * 是 demo 自创的区分色，不照搬官方（官方没有采集分级）。
 */
export const NODE_TIER_COLOR: Partial<Record<ItemId, number>> = {
  zhusun: 0xc8d47a,
  lugen: 0xd9e0c8,
  canyu: 0x8fa89a,
  chitiekuang: 0xa55b40,
}

/** 这种采集物的档位色号。未知/原型链键/非字符串返回 0 */
export function nodeTierColor(item: ItemId): number {
  if (typeof item !== 'string' || !Object.prototype.hasOwnProperty.call(NODE_TIER_COLOR, item)) return 0
  return NODE_TIER_COLOR[item]!
}
