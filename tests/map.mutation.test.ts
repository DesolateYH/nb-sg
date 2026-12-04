import { describe, expect, it } from 'vitest'
import { BAJUN_EAST, bakeGrid, blocked, cellOf, ringAt, ringBoundary, type MapDef } from '../shared/map'
import { walkable } from '../shared/pathfind'
import { CELL, CENTER_X, CENTER_Y, RING_INNER } from '../shared/constants'

const EMPTY = {
  id: 't', name: 't', width: 100, height: 100, spawnX: 50, spawnY: 50, obstacles: [],
} as unknown as MapDef
const WITH_CIRCLE = {
  ...EMPTY, obstacles: [{ shape: 'circle', x: 50, y: 50, r: 10 }],
} as unknown as MapDef
const WITH_RECT = {
  ...EMPTY, obstacles: [{ shape: 'rect', x: 20, y: 20, w: 10, h: 10 }],
} as unknown as MapDef

describe('map 变异硬化：非有限坐标、闭合多边形步数与碰撞边界', () => {
  it('单侧非有限坐标也落在第一档竹林，不掉进外围碎石带', () => {
    expect(ringAt(Number.NaN, CENTER_Y)).toBe('bamboo')
    expect(ringAt(CENTER_X, Number.POSITIVE_INFINITY)).toBe('bamboo')
    expect(ringAt(CENTER_X + RING_INNER * 0.5, CENTER_Y)).toBe('bamboo')
  })

  it('闭合多边形按 steps 个顶点输出；3 步合法，2.5 步非法返回空', () => {
    expect(ringBoundary(RING_INNER, 3)).toHaveLength(3)
    expect(ringBoundary(RING_INNER, 4)).toHaveLength(4)
    expect(ringBoundary(RING_INNER, 2.5)).toEqual([])
    expect(ringBoundary(RING_INNER, 3.5)).toEqual([])
    expect(ringBoundary(RING_INNER)).toHaveLength(128)
  })

  it('单侧非有限坐标的格子是图外哨兵，有限坐标按 floor 量化', () => {
    expect(cellOf(Number.NaN, 0)).toEqual({ cx: -1, cy: -1 })
    expect(cellOf(0, Number.POSITIVE_INFINITY)).toEqual({ cx: -1, cy: -1 })
    expect(cellOf(CELL * 1.5, CELL * 2.5)).toEqual({ cx: 1, cy: 2 })
  })

  it('出图边界与半径贴边不算碰撞（严格小于）', () => {
    expect(blocked(EMPTY, 5, 50, 5)).toBe(false)
    expect(blocked(EMPTY, 95, 50, 5)).toBe(false)
    expect(blocked(EMPTY, 50, 5, 5)).toBe(false)
    expect(blocked(EMPTY, 50, 95, 5)).toBe(false)
    expect(blocked(EMPTY, 4, 50, 5)).toBe(true)
  })

  it('圆形障碍：贴到半径和处不挡，进到里面才挡', () => {
    expect(blocked(WITH_CIRCLE, 60, 50, 0)).toBe(false)
    expect(blocked(WITH_CIRCLE, 59, 50, 0)).toBe(true)
  })

  it('矩形障碍在网格烘焙中：本格被挡，四个贴边的相邻格仍可走', () => {
    const rect = {
      ...BAJUN_EAST, obstacles: [{ shape: 'rect', x: 6400, y: 6400, w: 32, h: 32 }],
    } as unknown as MapDef
    const g = bakeGrid(rect, 0)
    expect(walkable(g, 200, 200)).toBe(false)
    expect(walkable(g, 199, 200)).toBe(true)
    expect(walkable(g, 201, 200)).toBe(true)
    expect(walkable(g, 200, 199)).toBe(true)
    expect(walkable(g, 200, 201)).toBe(true)
  })

  it('矩形障碍：贴边不挡，内部与半径之内挡', () => {
    expect(blocked(WITH_RECT, 30, 25, 0)).toBe(false)
    expect(blocked(WITH_RECT, 25, 25, 5)).toBe(true)
  })
})
