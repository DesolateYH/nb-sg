import { describe, it, expect } from 'vitest'
import { routeStations, routeBetween, travelEdges } from '../shared/travel'
import { waystationOf } from '../shared/waystation'

describe('路径经过站点 routeStations', () => {
  it('返回路径上每个驿站的名字，顺序与 routeBetween 一致', () => {
    const path = routeBetween('cun', 'guji1')
    const names = routeStations('cun', 'guji1')
    expect(names).toHaveLength(path.length)
    for (let i = 0; i < path.length; i++) {
      expect(names[i]).toBe(waystationOf(path[i])!.name)
    }
  })

  it('同源同站返回单元素数组', () => {
    expect(routeStations('cun', 'cun')).toEqual([waystationOf('cun')!.name])
  })

  it('任意两座都返回非空名字序列', () => {
    const ids = travelEdges().flatMap((e) => [e.a, e.b])
    const uniq = [...new Set(ids)]
    for (const a of uniq) {
      for (const b of uniq) {
        expect(routeStations(a, b).length).toBeGreaterThan(0)
      }
    }
  })

  it('未知 id 返回空数组', () => {
    expect(routeStations('nope', 'cun')).toEqual([])
    expect(routeStations('cun', null as unknown as string)).toEqual([])
  })

  it('全部名字非空字符串', () => {
    for (const n of routeStations('cun', 'guji4')) {
      expect(typeof n).toBe('string')
      expect(n.length).toBeGreaterThan(0)
    }
  })
})
