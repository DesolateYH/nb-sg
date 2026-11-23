import { describe, it, expect } from 'vitest'
import { CENTER_X, CENTER_Y, MAP_H, MAP_W } from '../shared/constants'
import { WAYSTATIONS, distFromVillage, nearestUnvisitedWaystation } from '../shared/waystation'

describe('waystationBounds', () => {
  it('共 9 座驿站', () => {
    expect(WAYSTATIONS.length).toBe(9)
  })
  it('所有驿站都在图内', () => {
    for (const w of WAYSTATIONS) {
      expect(w.x).toBeGreaterThanOrEqual(0)
      expect(w.x).toBeLessThanOrEqual(MAP_W)
      expect(w.y).toBeGreaterThanOrEqual(0)
      expect(w.y).toBeLessThanOrEqual(MAP_H)
    }
  })
  it('费用只取 0 / 30 / 60', () => {
    const fees = new Set(WAYSTATIONS.map((w) => w.fee))
    expect(fees).toEqual(new Set([0, 30, 60]))
  })
})

describe('nearestUnvisitedWaystation', () => {
  it('中心村出发：挑的是未踏勘里离中心村最近的一座', () => {
    const w = nearestUnvisitedWaystation(CENTER_X, CENTER_Y, ['cun'])
    expect(w).not.toBeNull()
    const remaining = WAYSTATIONS.filter((s) => s.id !== 'cun')
    const min = Math.min(...remaining.map(distFromVillage))
    expect(distFromVillage(w!)).toBeCloseTo(min, 6)
  })

  it('站在某座驿站前：挑的是离玩家最近的那一座未踏勘的', () => {
    const here = WAYSTATIONS[1]
    const visited = ['cun', here.id]
    const w = nearestUnvisitedWaystation(here.x, here.y, visited)
    const remaining = WAYSTATIONS.filter((s) => !visited.includes(s.id))
    const nearest = remaining.reduce((a, b) =>
      Math.hypot(b.x - here.x, b.y - here.y) < Math.hypot(a.x - here.x, a.y - here.y) ? b : a)
    expect(w!.id).toBe(nearest.id)
  })

  it('全踏勘过了返回 null，非有限坐标也返回 null', () => {
    expect(nearestUnvisitedWaystation(0, 0, WAYSTATIONS.map((w) => w.id))).toBeNull()
    expect(nearestUnvisitedWaystation(NaN, 0, [])).toBeNull()
    expect(nearestUnvisitedWaystation(0, Infinity, [])).toBeNull()
  })

  it('visited 里的未知/重复 id 不算踏勘过', () => {
    const w = nearestUnvisitedWaystation(CENTER_X, CENTER_Y, ['cun', 'cun', 'nope', '__proto__'])
    expect(w).not.toBeNull()
    expect(w!.id).not.toBe('cun')
  })

  it('visited 是字符串时按空列表处理 —— 不能拿子串匹配当踏勘过', () => {
    // 字符串的 includes 是子串匹配：'cun' 会把中心村驿误判成踏勘过而跳过它
    const w = nearestUnvisitedWaystation(CENTER_X, CENTER_Y, 'cun' as never)
    expect(w).not.toBeNull()
    expect(w!.id).toBe('cun')
  })

  it('visited 是 undefined 时按空列表处理，不抛 TypeError', () => {
    const w = nearestUnvisitedWaystation(CENTER_X, CENTER_Y, undefined as never)
    expect(w).not.toBeNull()
    expect(w!.id).toBe('cun')
  })
})
