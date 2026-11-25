/**
 * 世界坐标视线的集成测试（G15-R3）。
 *
 * worldLineOfSight 先按格心做整数视线预检，再按真实小数线段逐格过边；
 * 它必须与格心预检一致（格心对格心时），并且跟端点顺序无关。
 */
import { describe, expect, it } from 'vitest'
import {
  BAJUN_EAST, walkGrid, cellCenter, worldLineOfSight,
} from '../shared/map'
import { lineOfSight } from '../shared/pathfind'
import type { Waypoint } from '../shared/types'

const g = walkGrid(BAJUN_EAST)

describe('worldLineOfSight —— 与真实地图集成', () => {
  it('两端都是格心时，与整数格视线逐点一致', () => {
    let checked = 0
    for (let ax = 0; ax < 100; ax += 7) {
      for (let ay = 0; ay < 100; ay += 9) {
        for (let bx = 0; bx < 100; bx += 11) {
          for (let by = 0; by < 100; by += 13) {
            const a = cellCenter({ cx: ax, cy: ay })
            const b = cellCenter({ cx: bx, cy: by })
            expect(worldLineOfSight(g, a, b), `${ax},${ay}->${bx},${by}`)
              .toBe(lineOfSight(g, ax, ay, bx, by))
            checked++
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(10000)
  })

  it('格内小数偏移的端点正反查询同答案', () => {
    let checked = 0
    for (let i = 0; i < 2000; i++) {
      const a: Waypoint = { x: (i * 7919) % 9600 + 0.37, y: (i * 5171) % 9600 + 0.71 }
      const b: Waypoint = { x: (i * 3571) % 9600 + 0.19, y: (i * 2731) % 9600 + 0.83 }
      expect(worldLineOfSight(g, a, b), `i=${i}`).toBe(worldLineOfSight(g, b, a))
      checked++
    }
    expect(checked).toBe(2000)
  })

  it('坏端点双向不可见，查询前后网格不变', () => {
    const before = g.cells.slice()
    for (const bad of [NaN, Infinity, -Infinity, -1, 9601]) {
      expect(worldLineOfSight(g, { x: bad, y: 1 }, { x: 1, y: 1 })).toBe(false)
      expect(worldLineOfSight(g, { x: 1, y: 1 }, { x: 1, y: bad })).toBe(false)
    }
    expect(g.cells).toEqual(before)
  })
})
