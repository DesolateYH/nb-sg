import { describe, it, expect } from 'vitest'
import {
  ISLANDS, PORTS, SEA_LANES, islandOf, portOf, laneBetween, nearestPort,
  PROVINCE_SIZE, ISLAND_RADIUS, islandAt, seaLaneOf,
} from '../shared/world/archipelago'

describe('archipelago — 群岛/港口/海路基础表', () => {
  it('群岛与港口表自洽：每岛一港、港口 id 唯一', () => {
    expect(ISLANDS.length).toBeGreaterThanOrEqual(6)
    expect(PORTS).toHaveLength(ISLANDS.length)
    expect(new Set(PORTS.map((p) => p.id)).size).toBe(PORTS.length)
    for (const p of PORTS) expect(islandOf(p.islandId)).toBeTruthy()
  })

  it('按 id 查岛/港，原型链键与非字符串返回 null', () => {
    expect(islandOf('q1')!.name).toBe('青屿')
    expect(portOf('p-q1')!.islandId).toBe('q1')
    expect(islandOf('toString')).toBeNull()
    expect(islandOf(3 as never)).toBeNull()
    expect(portOf('nope')).toBeNull()
  })

  it('海路只连实际相邻港口，无直连与自连为 null', () => {
    expect(SEA_LANES.length).toBeGreaterThanOrEqual(8)
    const l = laneBetween('p-q1', 'p-q2')
    expect(l).toBeTruthy()
    expect(l!.distance).toBeGreaterThan(0)
    expect(laneBetween('p-q1', 'p-q1')).toBeNull()
    expect(laneBetween('p-q1', 'nope')).toBeNull()
  })

  it('nearestPort 在域内局部坐标里找最近港口', () => {
    const p = portOf('p-q1')!
    expect(nearestPort(p.x + 10, p.y + 10)).toBe(p)
    expect(nearestPort(NaN, 0)).toBeNull()
  })
})

describe('archipelago — 边界与守门', () => {
  it('越界/非有限坐标不查港口：域外的点不该落到某座港', () => {
    expect(PROVINCE_SIZE).toBe(9600)
    expect(nearestPort(-1, 0)).toBeNull()
    expect(nearestPort(PROVINCE_SIZE, 0)).toBeNull()
    expect(nearestPort(0, PROVINCE_SIZE)).toBeNull()
    expect(nearestPort(Infinity, 0)).toBeNull()
  })

  it('islandAt 只在岛半径内命中，半径外/坏输入为 null', () => {
    const i = islandOf('q1')!
    expect(islandAt(i.x, i.y)).toBe(i)
    expect(islandAt(i.x + ISLAND_RADIUS - 1, i.y)).toBe(i)
    expect(islandAt(i.x + ISLAND_RADIUS + 1, i.y)).toBeNull()
    expect(islandAt(NaN, 0)).toBeNull()
    expect(islandAt(PROVINCE_SIZE, 0)).toBeNull()
  })

  it('海路与港口查询对空值/原型键守门', () => {
    expect(seaLaneOf('toString')).toBeNull()
    expect(seaLaneOf(undefined as never)).toBeNull()
    expect(laneBetween('p-q1', '')).toBeNull()
    expect(portOf('__proto__')).toBeNull()
  })
})
