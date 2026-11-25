/**
 * lineOfSight 端点对称性（G15）。
 *
 * 视线是「两点之间有没有遮挡」的判定，不该跟谁是先写的端点有关。
 * 原实现用 Bresenham 从 a 走向 b，平手规则的符号随方向翻转，导致同一对
 * 端点正反查询结果不同。这里穷举小图把它钉死。
 */
import { describe, expect, it } from 'vitest'
import { lineOfSight, type Grid } from '../shared/pathfind'

function gridOf(w: number, h: number, mask: number): Grid {
  return {
    w, h,
    cells: Uint8Array.from({ length: w * h }, (_, i) => (mask >> i) & 1),
  }
}

describe('lineOfSight —— 端点对称', () => {
  it('穷举 3×3 全部障碍布局，任意两格正反查询必须相同', () => {
    let checked = 0
    let visible = 0
    for (let mask = 0; mask < 1 << 9; mask++) {
      const g = gridOf(3, 3, mask)
      for (let a = 0; a < 9; a++) {
        for (let b = 0; b < 9; b++) {
          const ax = a % 3; const ay = Math.floor(a / 3)
          const bx = b % 3; const by = Math.floor(b / 3)
          const forward = lineOfSight(g, ax, ay, bx, by)
          const reverse = lineOfSight(g, bx, by, ax, ay)
          expect(forward, `mask=${mask} ${ax},${ay}->${bx},${by}`).toBe(reverse)
          if (forward) visible++
          checked++
        }
      }
    }
    expect(checked).toBe(9 * 9 * (1 << 9))
    expect(visible).toBeGreaterThan(0)
  })

  it('抽样 4×4 障碍布局，正反查询也必须相同', () => {
    let checked = 0
    for (let mask = 0; mask < 1 << 16; mask += 137) {
      const g = gridOf(4, 4, mask)
      for (let a = 0; a < 16; a++) {
        for (let b = 0; b < 16; b++) {
          expect(
            lineOfSight(g, a % 4, Math.floor(a / 4), b % 4, Math.floor(b / 4)),
            `mask=${mask} ${a}->${b}`,
          ).toBe(lineOfSight(g, b % 4, Math.floor(b / 4), a % 4, Math.floor(a / 4)))
          checked++
        }
      }
    }
    expect(checked).toBeGreaterThan(10000)
  })

  it('原单向可见案例：正反取同一个答案（不能一端可见一端被挡）', () => {
    const g = gridOf(4, 4, 0b0000000000111111)
    const forward = lineOfSight(g, 2, 0, 0, 1)
    expect(lineOfSight(g, 0, 1, 2, 0)).toBe(forward)
  })

  it('越界与非有限端点正反都不可见，同格正反都可见', () => {
    const g = gridOf(4, 4, 0xffff)
    for (const bad of [-1, 4, NaN, Infinity, -Infinity]) {
      expect(lineOfSight(g, bad, 1, 1, 1)).toBe(false)
      expect(lineOfSight(g, 1, 1, bad, 1)).toBe(false)
    }
    expect(lineOfSight(g, 2, 2, 2, 2)).toBe(true)
  })
})
