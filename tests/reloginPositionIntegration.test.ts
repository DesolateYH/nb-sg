import { describe, it, expect } from 'vitest'
import { newPlayer } from '../server/room'
import { BAJUN_EAST, type MapDef } from '../shared/map'

function badMap(overrides: Partial<MapDef>): MapDef {
  return { ...BAJUN_EAST, ...overrides }
}

describe('reloginPosition 与入场建角色接线', () => {
  it('正常地图的出生坐标逐位不变', () => {
    const p = newPlayer('p1', '甲', 'jianshi', BAJUN_EAST)
    expect(p.x).toBe(BAJUN_EAST.spawnX)
    expect(p.y).toBe(BAJUN_EAST.spawnY)
  })

  it('出生点坏读数在建角色时就退回地图中心，不把 NaN 带进快照', () => {
    for (const overrides of [
      { spawnX: NaN }, { spawnY: Infinity },
      { spawnX: -1, spawnY: BAJUN_EAST.height + 1 },
      { spawnX: BAJUN_EAST.width + 1 },
    ]) {
      const p = newPlayer('p1', '甲', 'jianshi', badMap(overrides))
      expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true)
      expect(p.x).toBe(BAJUN_EAST.width / 2)
      expect(p.y).toBe(BAJUN_EAST.height / 2)
    }
  })

  it('出生点字段抛错时入场不崩，回地图中心', () => {
    const map = badMap({})
    Object.defineProperty(map, 'spawnX', { enumerable: true, get() { throw new Error('bad spawn') } })
    expect(() => newPlayer('p1', '甲', 'jianshi', map)).not.toThrow()
    const p = newPlayer('p1', '甲', 'jianshi', map)
    expect(p.x).toBe(BAJUN_EAST.width / 2)
    expect(p.y).toBe(BAJUN_EAST.height / 2)
  })

  it('落点守门只读地图，不改地图本身', () => {
    const map = badMap({})
    const before = { x: map.spawnX, y: map.spawnY, w: map.width, h: map.height }
    newPlayer('p1', '甲', 'jianshi', map)
    expect({ x: map.spawnX, y: map.spawnY, w: map.width, h: map.height }).toEqual(before)
  })
})
