/**
 * 九域边界读数：大世界边长与域数，复用 worldBounds 常量。
 */
import { GREATER_W, GREATER_H, WORLD_SCALE } from '../world/worldBounds'

export function worldBoundsGuide() {
  return { width: GREATER_W, height: GREATER_H, provinces: WORLD_SCALE * WORLD_SCALE }
}
