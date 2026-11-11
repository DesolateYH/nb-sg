import { describe, expect, it } from 'vitest'
import { CELL, MAP_H, MAP_W } from '../shared/constants'
import { BAJUN_EAST, cellOf, pathTo, walkGrid, type MapDef } from '../shared/map'
import { lineOfSight, walkable, type Cell } from '../shared/pathfind'
import type { Waypoint } from '../shared/types'

/** 独立线段/开矩形相交判定，不复用生产的逐网格遍历。 */
function crossesBlockedCell(from: Waypoint, to: Waypoint, cell: Cell): boolean {
  let enter = 0
  let leave = 1
  for (const axis of ['x', 'y'] as const) {
    const start = from[axis]
    const delta = to[axis] - start
    const low = cell[axis === 'x' ? 'cx' : 'cy'] * CELL
    const high = low + CELL
    if (delta === 0) {
      if (start <= low || start >= high) return false
      continue
    }
    const a = (low - start) / delta
    const b = (high - start) / delta
    enter = Math.max(enter, Math.min(a, b))
    leave = Math.min(leave, Math.max(a, b))
  }
  return enter < leave
}

function expectSafePath(map: MapDef, from: Waypoint, to: Waypoint): Waypoint[] {
  const g = walkGrid(map)
  for (const point of [from, to]) {
    const cell = cellOf(point.x, point.y)
    expect(walkable(g, cell.cx, cell.cy)).toBe(true)
  }
  const path = pathTo(map, from.x, from.y, to.x, to.y)
  expect(path.length).toBeGreaterThan(0)
  expect(path.at(-1)).toEqual(to)
  expect(pathTo(map, from.x, from.y, to.x, to.y)).toEqual(path)
  let anchor = from
  for (const point of path) {
    for (let cy = Math.floor(Math.min(anchor.y, point.y) / CELL); cy <= Math.floor(Math.max(anchor.y, point.y) / CELL); cy++) {
      for (let cx = Math.floor(Math.min(anchor.x, point.x) / CELL); cx <= Math.floor(Math.max(anchor.x, point.x) / CELL); cx++) {
        if (walkable(g, cx, cy)) continue
        expect(crossesBlockedCell(anchor, point, { cx, cy }), `${JSON.stringify(anchor)} -> ${JSON.stringify(point)} 穿过 (${cx},${cy})`).toBe(false)
      }
    }
    anchor = point
  }
  return path
}

function openMap(): MapDef {
  return { id: 'path-regression', name: '寻路回归', width: MAP_W, height: MAP_H, spawnX: 2400, spawnY: 2400, obstacles: [] }
}

describe('世界坐标寻路：每段按真实端点避开阻挡格', () => {
  it('真实地图中格心视线可见，但格内偏移不能让直连穿墙', () => {
    const from = { x: 1345, y: 159 }
    const to = { x: 1409, y: 191 }
    const g = walkGrid(BAJUN_EAST)
    expect(lineOfSight(g, 42, 4, 44, 5)).toBe(true)
    expect(walkable(g, 42, 5)).toBe(true)
    const path = expectSafePath(BAJUN_EAST, from, to)
    expect(path.length).toBeGreaterThanOrEqual(1)
  })

  it('格心预检通过时，真实线段越过阻塞侧格的精确格角仍须绕行', () => {
    const g = walkGrid(BAJUN_EAST)
    expect(lineOfSight(g, 42, 4, 44, 5)).toBe(true)
    expect(walkable(g, 42, 5)).toBe(true)
    const from = { x: 1360, y: 152 }
    const to = { x: 1424, y: 184 }
    expect(expectSafePath(BAJUN_EAST, from, to).length).toBeGreaterThanOrEqual(1)
  })

  it('string-pulling 不能从小数起点按格心删去首段的安全衔接', () => {
    const from = { x: 1003.9974362999201, y: 2390.2292189970613 }
    const to = { x: 3464.3231779038906, y: 2751.272568039596 }
    const a = cellOf(from.x, from.y)
    const b = cellOf(to.x, to.y)
    expect(lineOfSight(walkGrid(BAJUN_EAST), a.cx, a.cy, b.cx, b.cy)).toBe(false)
    expectSafePath(BAJUN_EAST, from, to)
  })

  it('string-pulling 替换精确末点后仍需保留必要的终点格心', () => {
    const from = { x: 2400, y: 2400 }
    const to = { x: 1212, y: 50 }
    const b = cellOf(to.x, to.y)
    expect(lineOfSight(walkGrid(BAJUN_EAST), 75, 75, b.cx, b.cy)).toBe(true)
    expectSafePath(BAJUN_EAST, from, to)
    expectSafePath(BAJUN_EAST, to, from)
  })

  it.each([
    ['零长度', { x: 128, y: 128 }, { x: 128, y: 128 }],
    ['同格小数', { x: 129.25, y: 130.5 }, { x: 150.75, y: 153.5 }],
    ['水平正向', { x: 64, y: 128 }, { x: 288, y: 128 }],
    ['水平负向', { x: 288, y: 128 }, { x: 64, y: 128 }],
    ['竖直正向', { x: 128, y: 64 }, { x: 128, y: 288 }],
    ['竖直负向', { x: 128, y: 288 }, { x: 128, y: 64 }],
    ['穿格角正向', { x: 80, y: 80 }, { x: 272, y: 272 }],
    ['穿格角负向', { x: 272, y: 272 }, { x: 80, y: 80 }],
    ['格角起步负正向', { x: 192, y: 128 }, { x: 64, y: 256 }],
    ['格角落点正负向', { x: 64.5, y: 256.25 }, { x: 192, y: 128 }],
    ['地图最外角', { x: 1, y: 1 }, { x: MAP_W - 1, y: MAP_H - 1 }],
    ['最后行列负向', { x: MAP_W - 1, y: MAP_H - 1 }, { x: 1, y: 1 }],
  ])('%s 保留一段精确直线且不会边界死循环', (_name, from, to) => {
    expect(expectSafePath(openMap(), from, to)).toEqual([to])
  })

  it('障碍格角的两个正交侧格仍须可通行，不能通过平滑切角', () => {
    const map = openMap()
    map.obstacles = [{ shape: 'rect', x: 320, y: 320, w: 32, h: 32 }]
    expect(walkable(walkGrid(map), 9, 9)).toBe(false)
    const from = { x: 272, y: 304 }
    const to = { x: 304, y: 272 }
    expect(expectSafePath(map, from, to).length).toBeGreaterThan(1)
    expect(expectSafePath(map, to, from).length).toBeGreaterThan(1)
  })

  it('起点已经在阻挡格里时保留交给 settle 推出的既有特例', () => {
    const map = openMap()
    map.obstacles = [{ shape: 'rect', x: 320, y: 320, w: 32, h: 32 }]
    expect(walkable(walkGrid(map), 10, 10)).toBe(false)
    expect(pathTo(map, 336, 336, 272, 272)).toEqual([{ x: 272, y: 272 }])
  })
})
