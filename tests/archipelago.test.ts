import { describe, it, expect } from 'vitest'
import {
  ISLANDS, PORTS, SEA_LANES, islandOf, portOf, laneBetween, nearestPort,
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
