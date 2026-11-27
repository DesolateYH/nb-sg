import { describe, it, expect } from 'vitest'
import { FERRY_ROUTES } from '../shared/world/coastline'
import {
  NODES, distanceBetween, nearestNode, bearingBetween, nodesInRadius,
} from '../shared/world/wuxia/ferryDistanceCompass'

describe('航程方位', () => {
  it('节点表由源表现算、冻结到元素', () => {
    expect(NODES.length).toBe(FERRY_ROUTES.length)
    expect(NODES.every((n) => Object.isFrozen(n))).toBe(true)
  })
  it('同源自距为 0，坏 id 距离为 0', () => {
    expect(distanceBetween(String(FERRY_ROUTES[0].id), String(FERRY_ROUTES[0].id))).toBe(0)
    expect(distanceBetween('nope', 'nada')).toBe(0)
    expect(distanceBetween(String(FERRY_ROUTES[0].id), null)).toBe(0)
  })
  it('最近节点：命中 / 超半径 null / 坏坐标 null', () => {
    const n = NODES[0]
    expect(nearestNode(n.x, n.y)).toMatchObject({ id: n.id })
    expect(nearestNode(n.x, n.y, -1)).toBeNull()
    expect(nearestNode(NaN, 0)).toBeNull()
    expect(nearestNode(Infinity, 0)).toBeNull()
  })
  it('方位往返相反，坏 id 返回空串', () => {
    const dir = bearingBetween(String(FERRY_ROUTES[0].id), String(FERRY_ROUTES[1].id))
    expect(dir).not.toBe('')
    const back = bearingBetween(String(FERRY_ROUTES[1].id), String(FERRY_ROUTES[0].id))
    const DIRS = ['东', '东南', '南', '西南', '西', '西北', '北', '东北']
    expect((DIRS.indexOf(dir) + 4) % 8).toBe(DIRS.indexOf(back))
    expect(bearingBetween('nope', 'nada')).toBe('')
  })
  it('半径筛选返回副本，坏输入返回空', () => {
    const n = NODES[0]
    const rows = nodesInRadius(n.x, n.y, 1)
    expect(rows.length).toBeGreaterThan(0)
    expect(rows[0]).not.toBe(rows[0] && NODES.find((z) => z.id === rows[0].id))
    expect(nodesInRadius(n.x, n.y, 0)).toEqual([])
    expect(nodesInRadius(NaN, 0, 10)).toEqual([])
  })
})
