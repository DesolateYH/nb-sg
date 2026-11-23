import { describe, expect, it } from 'vitest'
import { spotCircle, worldMapLayout } from '../client/ui/worldMap'
import type { TargetSpot } from '../shared/domain/targetSpots'

/**
 * 目标高亮圈。半径按地图比例算，坏布局尺寸（NaN）会让 r 变 NaN，
 * 圈就画不出来 —— 追踪着悬赏开地图时那颗圈正是要看的东西。夹回下限。
 */

const layout = worldMapLayout(1280, 720)
const spot = (radius: number): TargetSpot => ({ x: 4800, y: 4800, radius, kind: 'spawn' } as TargetSpot)

describe('spotCircle 坏输入守门', () => {
  it('正常半径按比例缩，且不低于下限 7', () => {
    expect(spotCircle(spot(700), layout).r).toBeCloseTo(Math.max(7, (700 / 9600) * layout.size))
    expect(spotCircle(spot(0), layout).r).toBe(7)
  })

  it('坏半径 / 坏布局尺寸都产出有限圈', () => {
    expect(spotCircle(spot(NaN), layout).r).toBe(7)
    const bad = spotCircle(spot(700), { ...layout, size: NaN })
    expect(Number.isFinite(bad.r) && Number.isFinite(bad.x) && Number.isFinite(bad.y)).toBe(true)
    expect(bad.r).toBeGreaterThanOrEqual(7)
  })
})
