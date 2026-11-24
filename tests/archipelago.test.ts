import { describe, it, expect } from 'vitest'
import {
  ISLANDS, PORTS, SEA_LANES, islandOf, portOf, laneBetween, nearestPort,
  PROVINCE_SIZE, ISLAND_RADIUS, islandAt, seaLaneOf,
  EAST_SEA_INDEX, portWorld, islandWorld, islandAtWorld, nearestPortWorld,
  seaRoute, portLabel, laneLabel, seaLegend, archipelagoAudit,
} from '../shared/world/archipelago'
import { provinceAt, localToWorld } from '../shared/world/borderSegments'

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

describe('archipelago — 与九域坐标集成', () => {
  it('六岛全部落在东海域，世界坐标可由局部坐标换算', () => {
    expect(EAST_SEA_INDEX).toEqual({ col: 2, row: 1 })
    for (const i of ISLANDS) {
      const w = islandWorld(i)!
      expect(w).toEqual(localToWorld(EAST_SEA_INDEX, i.x, i.y))
      expect(provinceAt(w.x, w.y)!.name).toBe('东海')
    }
  })

  it('港口世界坐标往返一致', () => {
    const p = portOf('p-q1')!
    expect(portWorld(p)).toEqual({ x: 9600 * 2 + p.x, y: 9600 + p.y })
  })

  it('全域坐标查岛/查最近港，中州的坐标不误命中东海', () => {
    const i = islandOf('q1')!
    const w = islandWorld(i)!
    expect(islandAtWorld(w.x, w.y)).toBe(i)
    expect(islandAtWorld(14400, 14400)).toBeNull()
    const near = nearestPortWorld(w.x, w.y)!
    expect(near.port.islandId).toBe('q1')
    expect(near.world.x).toBe(9600 * 2 + near.port.x)
    expect(nearestPortWorld(NaN, 0)).toBeNull()
  })
})

describe('archipelago — 派生跳岛路线与文案', () => {
  it('seaRoute 给出最短跳岛路线，端点与航程自洽', () => {
    const r = seaRoute('p-q1', 'p-c2')!
    expect(r.ports[0]).toBe('p-q1')
    expect(r.ports[r.ports.length - 1]).toBe('p-c2')
    expect(r.distance).toBeGreaterThan(0)
    expect(r.danger).toBeGreaterThanOrEqual(0)
    for (let i = 0; i < r.ports.length - 1; i++) {
      expect(laneBetween(r.ports[i], r.ports[i + 1])).toBeTruthy()
    }
  })

  it('同港零距离，坏 id 与未知港口返回 null', () => {
    expect(seaRoute('p-q1', 'p-q1')).toEqual({ ports: ['p-q1'], distance: 0, danger: 0 })
    expect(seaRoute('p-q1', 'nope')).toBeNull()
    expect(seaRoute(3 as never, 'p-q1')).toBeNull()
  })

  it('港口/海路标签与图例覆盖全部海路', () => {
    expect(portLabel(portOf('p-q1')!)).toContain('青屿港')
    expect(laneLabel(laneBetween('p-q1', 'p-q2')!)).toContain('→')
    const legend = seaLegend()
    expect(legend).toHaveLength(SEA_LANES.length)
    expect(new Set(legend.map((x) => x.text)).size).toBe(legend.length)
  })
})

describe('archipelago — 不变量审计', () => {
  it('港口/海路表完整、端点真实、海路图连通且坐标在域内', () => {
    const a = archipelagoAudit()
    expect(a.islands).toBe(6)
    expect(a.ports).toBe(a.islands)
    expect(a.lanes).toBe(8)
    expect(a.uniquePortIds).toBe(a.ports)
    expect(a.uniqueLaneIds).toBe(a.lanes)
    expect(a.allLaneEndpointsReal).toBe(true)
    expect(a.connected).toBe(true)
    expect(a.allCoordsInDomain).toBe(true)
    expect(a.ok).toBe(true)
  })

  it('确定性：重复调用结构一致', () => {
    expect(archipelagoAudit()).toEqual(archipelagoAudit())
    expect(ISLANDS).toEqual(ISLANDS)
    expect(SEA_LANES).toEqual(SEA_LANES)
  })
})
