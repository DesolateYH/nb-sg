import { describe, expect, it } from 'vitest'
import { lineOfSight, type Cell, type Grid } from '../shared/pathfind'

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
