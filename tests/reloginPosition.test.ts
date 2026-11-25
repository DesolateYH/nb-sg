import { describe, it, expect } from 'vitest'
import {
  safeReloginPosition, spawnOrDefault, type SafePosition,
} from '../shared/domain/player/reloginPosition'

const map = { width: 9600, height: 9600 }
const spawn = { x: 4800, y: 4800 }

describe('reloginPosition 重登落点核心守门', () => {
  it('合法候选原位复归，读数逐位不变', () => {
    const candidate = { x: 1234.5, y: 4321.25 }
    const r = safeReloginPosition(candidate, spawn, map)
    expect(r).toEqual({ x: 1234.5, y: 4321.25, source: 'candidate' })
    expect(safeReloginPosition(candidate, spawn, map)).toEqual(r)
    expect(candidate).toEqual({ x: 1234.5, y: 4321.25 })
  })

  it('坏候选一律回出生点，不把 NaN / 原型键带进角色坐标', () => {
    for (const bad of [
      null, undefined, 42, 'x', {}, { x: NaN, y: 1 }, { x: 1, y: Infinity },
      { x: -1, y: 1 }, { x: 9601, y: 1 }, { x: 1, y: -1 }, { x: 1, y: 9601 },
      Object.create({ x: 1, y: 2 }),
    ]) {
      expect(safeReloginPosition(bad, spawn, map)).toEqual({ x: 4800, y: 4800, source: 'spawn' })
    }
  })

  it('出生点本身坏时回地图中心，中心仍有限', () => {
    for (const bad of [
      { x: NaN, y: 0 }, { x: 1e308, y: 1 }, { x: -1, y: 1 }, { x: 1, y: 9601 }, null,
    ]) {
      const r = spawnOrDefault(bad, map)
      expect(r).toEqual({ x: 4800, y: 4800 })
      expect(Number.isFinite(r.x) && Number.isFinite(r.y)).toBe(true)
    }
  })

  it('不可行走的候选回出生点，行走判据由调用方注入', () => {
    const walkable = (x: number, y: number) => x < 2000
    expect(safeReloginPosition({ x: 1000, y: 1000 }, spawn, map, walkable).source).toBe('candidate')
    expect(safeReloginPosition({ x: 3000, y: 1000 }, spawn, map, walkable)).toEqual({
      x: 4800, y: 4800, source: 'spawn',
    })
  })

  it('结果都是新对象，调用方改它不影响后续查询', () => {
    const first: SafePosition = safeReloginPosition({ x: 1, y: 2 }, spawn, map)
    const before = { ...first }
    ;(first as any).x = 999
    expect(safeReloginPosition({ x: 1, y: 2 }, spawn, map)).toEqual(before)
  })
})
