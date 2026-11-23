import { describe, it, expect } from 'vitest'
import { aStar, nearestWalkable, lineOfSight, walkable, type Grid, type Cell } from '../shared/pathfind'
import { mulberry32, type Rng } from './helpers/rng'
import { forAll } from './helpers/forAll'

const gridArb = (r: Rng): Grid => {
  const w = r.int(4, 12)
  const h = r.int(4, 12)
  const cells = new Uint8Array(w * h)
  for (let i = 0; i < w * h; i++) cells[i] = r.next() < 0.25 ? 0 : 1
  return { w, h, cells }
}
const walkableCells = (g: Grid): Cell[] => {
  const out: Cell[] = []
  for (let cy = 0; cy < g.h; cy++) for (let cx = 0; cx < g.w; cx++) {
    if (walkable(g, cx, cy)) out.push({ cx, cy })
  }
  return out
}

describe('pathfind fuzz 不变量', () => {
  it('nearestWalkable 返回空或可走格', () => {
    const arb = (r: Rng) => ({ g: gridArb(r), cx: r.int(-2, 13), cy: r.int(-2, 13) })
    const res = forAll(arb, ({ g, cx, cy }) => {
      const p = nearestWalkable(g, cx, cy)
      return p === null || walkable(g, p.cx, p.cy)
    }, { seed: 21, runs: 400 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
  })

  it('aStar 路径只含可走格、逐格相邻、首尾对齐', () => {
    const arb = (r: Rng) => {
      const g = gridArb(r)
      const cells = walkableCells(g)
      if (cells.length < 2) return { g, a: null, b: null }
      return { g, a: r.pick(cells), b: r.pick(cells) }
    }
    const res = forAll(arb, ({ g, a, b }) => {
      if (!a || !b || (a.cx === b.cx && a.cy === b.cy)) return true
      const path = aStar(g, a.cx, a.cy, b.cx, b.cy)
      if (path.length === 0) return true
      // aStar 返回的是「离开起点后的逐格落脚点」，不含起点本身。
      const first = path[0]!
      if (Math.abs(first.cx - a.cx) > 1 || Math.abs(first.cy - a.cy) > 1) return false
      const last = path[path.length - 1]!
      if (last.cx !== b.cx || last.cy !== b.cy) return false
      for (let i = 0; i < path.length; i++) {
        const c = path[i]!
        if (!walkable(g, c.cx, c.cy)) return false
        if (i > 0) {
          const p = path[i - 1]!
          if (Math.abs(c.cx - p.cx) > 1 || Math.abs(c.cy - p.cy) > 1) return false
        }
      }
      return true
    }, { seed: 22, runs: 400 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
  })

  it('lineOfSight 越界返回 false、同一可走格返回 true、任意坐标不抛', () => {
    const arb = (r: Rng) => {
      const g = gridArb(r)
      return { g, ax: r.int(-2, g.w + 1), ay: r.int(-2, g.h + 1), bx: r.int(-2, g.w + 1), by: r.int(-2, g.h + 1) }
    }
    const res = forAll(arb, ({ g, ax, ay, bx, by }) => {
      const v = lineOfSight(g, ax, ay, bx, by)
      if (typeof v !== 'boolean') return false
      if (ax < 0 || ay < 0 || ax >= g.w || ay >= g.h) return v === false
      return true
    }, { seed: 23, runs: 400 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
    const g = gridArb(mulberry32(5))
    const cell = walkableCells(g)[0]!
    expect(lineOfSight(g, cell.cx, cell.cy, cell.cx, cell.cy)).toBe(true)
  })
})
