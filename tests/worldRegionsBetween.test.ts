import { describe, it, expect } from 'vitest'
import { regionsBetween } from '../shared/world/regions'
import { CENTER_X, CENTER_Y } from '../shared/constants'

describe('regionsBetween 直线跨过的带序列', () => {
  it('从中心村到正东远处：按由内到外四带，无重复相邻', () => {
    const seq = regionsBetween(CENTER_X, CENTER_Y, CENTER_X + 4790, CENTER_Y)
    expect(seq).toEqual(['bamboo', 'creek', 'ruins', 'scree'])
  })

  it('同带内短距离：只返回一带', () => {
    const seq = regionsBetween(CENTER_X, CENTER_Y, CENTER_X + 100, CENTER_Y + 100)
    expect(seq).toEqual(['bamboo'])
  })

  it('反向走序列相反，且起终点带一定在序列首尾', () => {
    const a = [CENTER_X, CENTER_Y] as const
    const b = [CENTER_X + 4790, CENTER_Y + 4790] as const
    const fwd = regionsBetween(a[0], a[1], b[0], b[1])
    const rev = regionsBetween(b[0], b[1], a[0], a[1])
    expect(rev).toEqual([...fwd].reverse())
  })

  it('非有限坐标返回空数组', () => {
    expect(regionsBetween(NaN, 0, 1, 1)).toEqual([])
    expect(regionsBetween(0, 0, Infinity, 1)).toEqual([])
  })

  it('极端有限坐标距离溢出也不死循环，立即返回', () => {
    const r = regionsBetween(-1e308, 0, 1e308, 0)
    expect(Array.isArray(r)).toBe(true)
    expect(r.length).toBeLessThanOrEqual(2)
  })
})
