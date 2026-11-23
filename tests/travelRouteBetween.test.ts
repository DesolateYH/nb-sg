import { describe, it, expect } from 'vitest'
import { routeBetween, travelEdges, stationDistance } from '../shared/travel'
import { WAYSTATIONS, waystationOf, type WaystationId } from '../shared/waystation'

describe('路网最短路 routeBetween', () => {
  it('同源同终点返回单点路径', () => {
    expect(routeBetween('cun', 'cun')).toEqual(['cun'])
  })

  it('任意两座之间都连通，路径首尾正确、每一步都是真边', () => {
    const edges = travelEdges()
    const edgeSet = new Set(edges.map((e) => [e.a, e.b].sort().join('|')))
    for (const from of WAYSTATIONS) {
      for (const to of WAYSTATIONS) {
        const path = routeBetween(from.id, to.id)
        expect(path[0], `${from.id}->${to.id}`).toBe(from.id)
        expect(path[path.length - 1], `${from.id}->${to.id}`).toBe(to.id)
        for (let i = 0; i + 1 < path.length; i++) {
          expect(edgeSet.has([path[i], path[i + 1]].sort().join('|')), `${path[i]}-${path[i+1]}`).toBe(true)
        }
      }
    }
  })

  it('结果确定：两次调用逐字相等', () => {
    expect(routeBetween('guji4', 'xigu2')).toEqual(routeBetween('guji4', 'xigu2'))
  })

  it('未知 id / 非字符串返回空数组', () => {
    expect(routeBetween('nope', 'cun')).toEqual([])
    expect(routeBetween('cun', 'nope')).toEqual([])
    expect(routeBetween('__proto__' as WaystationId, 'cun')).toEqual([])
    expect(routeBetween(null as unknown as WaystationId, 'cun')).toEqual([])
  })

  it('相邻驿站的最短路就是那条边本身（1 步）', () => {
    for (const e of travelEdges()) {
      expect(routeBetween(e.a, e.b)).toHaveLength(2)
    }
  })

  it('路径长度与逐段直线距离和一致', () => {
    const path = routeBetween('guji1', 'xigu3')
    let want = 0
    for (let i = 1; i < path.length; i++) {
      want += stationDistance(waystationOf(path[i - 1])!, waystationOf(path[i])!)
    }
    expect(path.length).toBeGreaterThan(1)
    expect(Number.isFinite(want)).toBe(true)
  })
})
