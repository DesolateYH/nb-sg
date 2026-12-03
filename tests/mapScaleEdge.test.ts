import { describe, expect, it } from 'vitest'
import { edgeCornerText, edgeGaps, edgeGapsText, edgeHintText, nearestEdge } from '../client/ui/mapScaleEdge'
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

describe('edgeHintText — 靠近图边时的提示行', () => {
  it('离最近边在阈值内时写出方向与步数', () => {
    expect(edgeHintText(9000, 5000, 1000)).toBe('离东边 600 步')
  })

  it('阈值边界上的距离算在内', () => {
    expect(edgeHintText(9000, 5000, 600)).toBe('离东边 600 步')
  })

  it('离所有边都超过阈值时返回空串，不打扰', () => {
    expect(edgeHintText(MAP_W / 2, MAP_H / 2, 1000)).toBe('')
  })

  it('坏坐标与坏阈值返回空串', () => {
    expect(edgeHintText(NaN, 0, 1000)).toBe('')
    expect(edgeHintText(0, 0, -1)).toBe('')
    expect(edgeHintText(0, 0, Infinity)).toBe('')
  })
})

describe('edgeGapsText — 四条边各离多远', () => {
  it('按北、南、西、东的顺序写出四个步数', () => {
    // 点 (1000, 2000)：北 2000、南 7600、西 1000、东 8600
    expect(edgeGapsText(1000, 2000)).toBe('离北 2000 · 南 7600 · 西 1000 · 东 8600 步')
  })

  it('坏坐标返回空串', () => {
    expect(edgeGapsText(NaN, 0)).toBe('')
  })
})

describe('edgeCornerText — 「贴着西北角」', () => {
  it('同时贴着两条边时说出角名', () => {
    expect(edgeCornerText(0, 0, 50)).toBe('贴着西北角')
    expect(edgeCornerText(40, 30, 50)).toBe('贴着西北角')
    expect(edgeCornerText(MAP_W, MAP_H, 50)).toBe('贴着东南角')
  })

  it('只贴着一条边，或在图中间，都不说角', () => {
    expect(edgeCornerText(100, MAP_H / 2, 50)).toBe('')
    expect(edgeCornerText(20, MAP_H / 2, 50)).toBe('')
    expect(edgeCornerText(MAP_W / 2, MAP_H / 2, 50)).toBe('')
  })

  it('坏坐标或负的阈值返回空串', () => {
    expect(edgeCornerText(NaN, 0, 50)).toBe('')
    expect(edgeCornerText(0, 0, -1)).toBe('')
  })
})
