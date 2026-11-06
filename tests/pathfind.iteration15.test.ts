import { describe, expect, it } from 'vitest'
import { aStar, lineOfSight, type Cell, type Grid } from '../shared/pathfind'

function gridOf(rows: string[]): Grid {
  return {
    w: rows[0].length,
    h: rows.length,
    cells: Uint8Array.from(rows.join(''), (cell) => cell === '#' ? 0 : 1),
  }
}

/** 独立几何判据：格心连线是否穿过障碍格内部，不复用 Bresenham 的步进规则。 */
function crossesCell(from: Cell, to: Cell, blocked: Cell): boolean {
  let enter = 0
  let leave = 1
  for (const axis of ['cx', 'cy'] as const) {
    const start = from[axis] * 2 + 1
    const delta = (to[axis] - from[axis]) * 2
    const low = blocked[axis] * 2
    const high = low + 2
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

describe('第15项第1轮：合法边缘上的视线安全审计', () => {
  it.each([
    ['单格', ['.']],
    ['单行', ['......']],
    ['单列', ['.', '.', '.', '.', '.', '.']],
    ['含最后一行与最后一列的空图', ['....', '....', '....']],
  ])('%s 的任意格心之间都能直连', (_name, rows) => {
    const g = gridOf(rows)
    for (let a = 0; a < g.cells.length; a++) {
      for (let b = 0; b < g.cells.length; b++) {
        expect(lineOfSight(g, a % g.w, Math.floor(a / g.w), b % g.w, Math.floor(b / g.w))).toBe(true)
      }
    }
  })

  it('沿最后一行和最后一列的障碍不会被越过', () => {
    const g = gridOf(['...', '..#', '.#.'])
    expect(lineOfSight(g, 0, 2, 2, 2)).toBe(false)
    expect(lineOfSight(g, 2, 0, 2, 2)).toBe(false)
    expect(lineOfSight(g, 2, 2, 0, 2)).toBe(false)
    expect(lineOfSight(g, 2, 2, 2, 0)).toBe(false)
  })

  it('图边角的斜向缝隙在两个方向都不能直连', () => {
    const g = gridOf(['.#', '#.'])
    expect(lineOfSight(g, 0, 0, 1, 1)).toBe(false)
    expect(lineOfSight(g, 1, 1, 0, 0)).toBe(false)
  })

  it('越界端点不能折回数组内另一行的可通行格', () => {
    const g = gridOf(['...', '...', '...'])
    for (const outside of [
      { cx: -1, cy: 1 }, { cx: g.w, cy: 0 },
      { cx: 1, cy: -1 }, { cx: 0, cy: g.h },
    ]) {
      expect(lineOfSight(g, outside.cx, outside.cy, 1, 1)).toBe(false)
      expect(lineOfSight(g, 1, 1, outside.cx, outside.cy)).toBe(false)
    }
  })

  it('穷举4×4图中单障碍和所有格心端点，获准的直线均不穿过障碍内部', () => {
    const g = gridOf(['....', '....', '....', '....'])
    let checked = 0
    let visible = 0
    for (let blocked = 0; blocked < g.cells.length; blocked++) {
      g.cells.fill(1)
      g.cells[blocked] = 0
      const wall = { cx: blocked % g.w, cy: Math.floor(blocked / g.w) }
      for (let a = 0; a < g.cells.length; a++) {
        const from = { cx: a % g.w, cy: Math.floor(a / g.w) }
        for (let b = 0; b < g.cells.length; b++) {
          const to = { cx: b % g.w, cy: Math.floor(b / g.w) }
          checked++
          if (!lineOfSight(g, from.cx, from.cy, to.cx, to.cy)) continue
          expect(crossesCell(from, to, wall)).toBe(false)
          visible++
        }
      }
    }
    expect(checked).toBe(4096)
    expect(visible).toBeGreaterThan(2000)
  })
})

/** 全点对最短路参考：只构造合法相邻边，不使用 A* 的堆、启发式或邻居顺序。 */
function minimumCosts(g: Grid): number[][] {
  const costs = Array.from({ length: g.cells.length }, () => Array<number>(g.cells.length).fill(Infinity))
  for (let a = 0; a < g.cells.length; a++) {
    if (g.cells[a] !== 1) continue
    costs[a][a] = 0
    const ax = a % g.w
    const ay = Math.floor(a / g.w)
    for (let b = 0; b < g.cells.length; b++) {
      if (a === b || g.cells[b] !== 1) continue
      const bx = b % g.w
      const by = Math.floor(b / g.w)
      const dx = Math.abs(ax - bx)
      const dy = Math.abs(ay - by)
      if (Math.max(dx, dy) !== 1) continue
      const diagonal = dx === 1 && dy === 1
      if (diagonal && (g.cells[ay * g.w + bx] !== 1 || g.cells[by * g.w + ax] !== 1)) continue
      costs[a][b] = diagonal ? 14 : 10
    }
  }
  // Floyd-Warshall：枚举允许充当中转的格子，独立求所有起终点的最短代价。
  for (let via = 0; via < g.cells.length; via++) {
    for (let from = 0; from < g.cells.length; from++) {
      for (let to = 0; to < g.cells.length; to++) {
        costs[from][to] = Math.min(costs[from][to], costs[from][via] + costs[via][to])
      }
    }
  }
  return costs
}

function checkedPathCost(g: Grid, from: Cell, path: Cell[]): number {
  let cost = 0
  let previous = from
  for (const cell of path) {
    expect(Number.isInteger(cell.cx) && Number.isInteger(cell.cy)).toBe(true)
    expect(cell.cx >= 0 && cell.cx < g.w && cell.cy >= 0 && cell.cy < g.h).toBe(true)
    expect(g.cells[cell.cy * g.w + cell.cx]).toBe(1)
    const dx = Math.abs(cell.cx - previous.cx)
    const dy = Math.abs(cell.cy - previous.cy)
    expect(Math.max(dx, dy)).toBe(1)
    if (dx === 1 && dy === 1) {
      expect(g.cells[previous.cy * g.w + cell.cx]).toBe(1)
      expect(g.cells[cell.cy * g.w + previous.cx]).toBe(1)
      cost += 14
    } else {
      cost += 10
    }
    previous = cell
  }
  return cost
}

describe('第15项第2轮：A* 可达性、最短代价和选路确定性审计', () => {
  it('穷举3×3全部512种障碍布局，合法不同端点的路径与独立最短路一致', () => {
    let compared = 0
    let reachable = 0
    let unreachable = 0
    for (let mask = 0; mask < 1 << 9; mask++) {
      const g: Grid = {
        w: 3, h: 3,
        cells: Uint8Array.from({ length: 9 }, (_, index) => (mask >> index) & 1),
      }
      const before = g.cells.slice()
      const costs = minimumCosts(g)
      for (let a = 0; a < g.cells.length; a++) {
        if (g.cells[a] !== 1) continue
        const from = { cx: a % g.w, cy: Math.floor(a / g.w) }
        for (let b = 0; b < g.cells.length; b++) {
          if (a === b || g.cells[b] !== 1) continue
          const to = { cx: b % g.w, cy: Math.floor(b / g.w) }
          const path = aStar(g, from.cx, from.cy, to.cx, to.cy)
          compared++
          if (costs[a][b] === Infinity) {
            expect(path, `mask=${mask}, ${a}->${b}`).toEqual([])
            unreachable++
          } else {
            expect(path.length, `mask=${mask}, ${a}->${b}`).toBeGreaterThan(0)
            expect(path[path.length - 1]).toEqual(to)
            expect(path[0]).not.toEqual(from)
            expect(checkedPathCost(g, from, path), `mask=${mask}, ${a}->${b}`).toBe(costs[a][b])
            reachable++
          }
          expect(aStar(g, from.cx, from.cy, to.cx, to.cy)).toEqual(path)
        }
      }
      expect(g.cells).toEqual(before)
    }
    expect(compared).toBe(9216)
    expect(reachable).toBeGreaterThan(0)
    expect(unreachable).toBeGreaterThan(0)
  })

  it.each([
    ['单行', ['......']],
    ['单列', ['.', '.', '.', '.', '.', '.']],
  ])('%s 的首尾之间双向可达且保持正交最短代价', (_name, rows) => {
    const g = gridOf(rows)
    const start = { cx: 0, cy: 0 }
    const end = { cx: g.w - 1, cy: g.h - 1 }
    for (const [from, to] of [[start, end], [end, start]]) {
      const path = aStar(g, from.cx, from.cy, to.cx, to.cy)
      expect(path).toHaveLength(g.cells.length - 1)
      expect(path[path.length - 1]).toEqual(to)
      expect(checkedPathCost(g, from, path)).toBe((g.cells.length - 1) * 10)
    }
  })

  it('上下绕墙同代价时按cell下标选择上方路线', () => {
    const g = gridOf(['.....', '..#..', '.....'])
    const expected = [
      { cx: 1, cy: 0 }, { cx: 2, cy: 0 }, { cx: 3, cy: 0 }, { cx: 4, cy: 1 },
    ]
    expect(aStar(g, 0, 1, 4, 1)).toEqual(expected)
    expect(checkedPathCost(g, { cx: 0, cy: 1 }, expected)).toBe(48)
    expect(aStar(g, 0, 1, 4, 1)).toEqual(expected)
  })
})
