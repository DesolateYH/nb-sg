import { describe, it, expect } from 'vitest'
import {
  WORLD_SCALE, GREATER_W, GREATER_H, WORLD_CENTER, PROVINCE_SIZE,
  ALL_PROVINCES, PROVINCE_GRID,
  provinceCell, provinceAtCell, provinceAt, localAt, worldAt,
  neighborProvinces,
  worldInBounds, clampToWorld, edgeDistance, nearestBorder, isProvinceEdge,
} from '../shared/world/worldBounds'

describe('worldBounds 常量与九域格栅', () => {
  it('大世界是 3×3 个旧地图，中州在正中', () => {
    expect(WORLD_SCALE).toBe(3)
    expect(PROVINCE_SIZE).toBe(9600)
    expect(GREATER_W).toBe(28800)
    expect(GREATER_H).toBe(28800)
    expect(WORLD_CENTER).toEqual({ x: 14400, y: 14400 })
    expect(ALL_PROVINCES).toHaveLength(9)
    expect(PROVINCE_GRID[1][1]).toBe('zhongzhou')
  })

  it('九域布局：北漠/天穹/东莱，西陲/中州/东海，火山/幽墟/南疆', () => {
    expect(PROVINCE_GRID).toEqual([
      ['beimo', 'tianqiong', 'donglai'],
      ['xichui', 'zhongzhou', 'donghai'],
      ['huoshan', 'youxu', 'nanjiang'],
    ])
  })

  it('格索引与域 id 互查一致', () => {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const id = PROVINCE_GRID[row][col]
        expect(provinceCell(id)).toEqual({ col, row })
        expect(provinceAtCell(col, row)).toBe(id)
      }
    }
    expect(provinceCell('__proto__')).toBeNull()
    expect(provinceAtCell(-1, 0)).toBeNull()
    expect(provinceAtCell(3, 0)).toBeNull()
  })
})

describe('世界坐标 ↔ 域内坐标', () => {
  it('世界中心落在中州局部中心', () => {
    expect(provinceAt(14400, 14400)).toBe('zhongzhou')
    expect(localAt(14400, 14400)).toEqual({ lx: 4800, ly: 4800 })
    expect(worldAt('zhongzhou', 4800, 4800)).toEqual({ x: 14400, y: 14400 })
  })

  it('每一域取四点，localAt→worldAt 都回到原点', () => {
    for (const id of ALL_PROVINCES) {
      for (const [lx, ly] of [[0, 0], [4800, 4800], [9599, 9599], [1234, 8765]]) {
        const w = worldAt(id, lx, ly)!
        expect(w).not.toBeNull()
        expect(provinceAt(w.x, w.y)).toBe(id)
        expect(localAt(w.x, w.y)).toEqual({ lx, ly })
      }
    }
  })

  it('相邻域以 PROVINCE_SIZE 为界，恰好在边界上的点归右/下的域', () => {
    expect(provinceAt(9599, 0)).toBe('beimo')
    expect(provinceAt(9600, 0)).toBe('tianqiong')
    expect(provinceAt(0, 9599)).toBe('beimo')
    expect(provinceAt(0, 9600)).toBe('xichui')
    expect(provinceAt(28800, 28800)).toBe('nanjiang')
  })
})

describe('邻域', () => {
  it('中州四邻；角域只有两邻；不存在未知域的邻域', () => {
    expect(neighborProvinces('zhongzhou')).toEqual([
      'tianqiong', 'xichui', 'donghai', 'youxu',
    ])
    expect(neighborProvinces('beimo')).toEqual(['tianqiong', 'xichui'])
    expect(neighborProvinces('nanjiang')).toEqual(['donghai', 'youxu'])
    expect(neighborProvinces('__proto__')).toBeNull()
  })
})

describe('worldBounds 边界 / 极值 / 守门', () => {
  it('有限且落在大世界内才算在界内，边界本身算界内', () => {
    expect(worldInBounds(0, 0)).toBe(true)
    expect(worldInBounds(GREATER_W, GREATER_H)).toBe(true)
    expect(worldInBounds(WORLD_CENTER.x, WORLD_CENTER.y)).toBe(true)
    expect(worldInBounds(GREATER_W + 1, 0)).toBe(false)
    expect(worldInBounds(-1, 0)).toBe(false)
    expect(worldInBounds(NaN, 0)).toBe(false)
    expect(worldInBounds(0, Infinity)).toBe(false)
  })

  it('clampToWorld 把坏读数拉回有效范围，非有限落到世界中心', () => {
    expect(clampToWorld(-100, GREATER_H + 500)).toEqual({ x: 0, y: GREATER_H })
    expect(clampToWorld(NaN, Infinity)).toEqual({ x: WORLD_CENTER.x, y: GREATER_H })
    expect(clampToWorld(-Infinity, 3)).toEqual({ x: 0, y: 3 })
    expect(clampToWorld(4800, 4800)).toEqual({ x: 4800, y: 4800 })
  })

  it('极大有限值不溢出：查域 / 局部坐标返回 null，域内局部非法也返回 null', () => {
    expect(provinceAt(1e308, 1e308)).toBeNull()
    expect(provinceAt(-1e308, 0)).toBeNull()
    expect(localAt(1e308, 0)).toBeNull()
    expect(worldAt('zhongzhou', Infinity, 0)).toBeNull()
    expect(worldAt('zhongzhou', -1, 0)).toBeNull()
    expect(worldAt('__proto__', 1, 1)).toBeNull()
  })

  it('edgeDistance 给出到最近大世界边缘的距离', () => {
    expect(edgeDistance(0, 0)).toBe(0)
    expect(edgeDistance(WORLD_CENTER.x, WORLD_CENTER.y)).toBe(14400)
    expect(edgeDistance(GREATER_W, 100)).toBe(0)
    expect(edgeDistance(1e308, 0)).toBe(0)
  })

  it('nearestBorder 标出最近的边，中心视作 interior', () => {
    expect(nearestBorder(10, 14400)).toEqual({ edge: 'west', distance: 10 })
    expect(nearestBorder(14400, GREATER_H - 5)).toEqual({ edge: 'south', distance: 5 })
    expect(nearestBorder(GREATER_W - 7, 14400)).toEqual({ edge: 'east', distance: 7 })
    expect(nearestBorder(14400, 9)).toEqual({ edge: 'north', distance: 9 })
    expect(nearestBorder(WORLD_CENTER.x, WORLD_CENTER.y)).toEqual({
      edge: 'interior', distance: 14400,
    })
  })

  it('isProvinceEdge 判断局部点是否贴着域边界，支持 eps 容差', () => {
    expect(isProvinceEdge(0, 100)).toBe(true)
    expect(isProvinceEdge(PROVINCE_SIZE, 100)).toBe(true)
    expect(isProvinceEdge(4800, 100)).toBe(false)
    expect(isProvinceEdge(100, PROVINCE_SIZE - 0.5, 1)).toBe(true)
    expect(isProvinceEdge(NaN, 0)).toBe(false)
  })
})
