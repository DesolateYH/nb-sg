import { describe, expect, it } from 'vitest'
import { edgeGaps, nearestEdge } from '../client/ui/mapScaleEdge'
import { MAP_H, MAP_W } from '../shared/constants'

describe('edgeGaps — 到全图四条边的距离', () => {
  it('图中心到四边距离相等，各为半边长', () => {
    const g = edgeGaps(MAP_W / 2, MAP_H / 2)
    expect(g).toEqual({
      north: MAP_H / 2,
      south: MAP_H / 2,
      west: MAP_W / 2,
      east: MAP_W / 2,
    })
  })

  it('贴着西北角时北与西为 0，南与东为整图边长', () => {
    expect(edgeGaps(0, 0)).toEqual({ north: 0, south: MAP_H, west: 0, east: MAP_W })
  })

  it('越出图外的坐标夹回边上，距离不为负', () => {
    const g = edgeGaps(-50, MAP_H + 30)
    expect(g).not.toBeNull()
    expect(g!.west).toBe(0)
    expect(g!.south).toBe(0)
    expect(g!.north).toBe(MAP_H)
    expect(g!.east).toBe(MAP_W)
  })

  it('非有限坐标返回 null', () => {
    expect(edgeGaps(NaN, 10)).toBeNull()
    expect(edgeGaps(10, Infinity)).toBeNull()
  })
})

describe('nearestEdge — 离玩家最近的那条边', () => {
  it('靠近哪条边就报哪条边与距离', () => {
    expect(nearestEdge(9000, 5000)).toEqual({ side: 'east', dist: MAP_W - 9000 })
    expect(nearestEdge(4000, 100)).toEqual({ side: 'north', dist: 100 })
  })

  it('并列时按 北、南、西、东 的顺序取先出现者', () => {
    // 图中心四边等距，取北
    expect(nearestEdge(MAP_W / 2, MAP_H / 2)).toEqual({ side: 'north', dist: MAP_H / 2 })
  })

  it('非有限坐标返回 null', () => {
    expect(nearestEdge(NaN, 0)).toBeNull()
  })
})
