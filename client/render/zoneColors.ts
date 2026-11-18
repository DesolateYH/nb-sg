import type { Terrain } from '../../shared/map'

/**
 * 四带底色。**地面绘制（Backdrop）与全屏地图图例共用一处**——
 * 图例的色块和玩家脚下那片地必须是同一个颜色，另抄一份迟早会漂移。
 *
 * 这里不 import Phaser：它是纯数据，能在 node 单测里直接断言。
 * 乱石岗比古迹更冷更暗，那一带是背光的碎石堆，不是人住过的地方。
 */
export const ZONE_FILL: Record<Terrain, number> = {
  bamboo: 0x466b34,
  creek: 0x8a7a55,
  ruins: 0x6e6a5f,
  scree: 0x565b5c,
}
