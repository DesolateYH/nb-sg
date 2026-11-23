import { describe, expect, it } from 'vitest'
import { pathRemainingLength } from '../client/ui/pathGuide'

describe('pathRemainingLength — 剩余路径读数', () => {
  it('沿折线累加各段长度，给出剩余步数与路点数', () => {
    const path = [{ x: 0, y: 0 }, { x: 30, y: 40 }, { x: 30, y: 40 }]
    const r = pathRemainingLength(path)
    expect(r.steps).toBeCloseTo(50)
    expect(r.waypoints).toBe(2)
  })

  it('从当前位置到首点也计入', () => {
    const path = [{ x: 0, y: 0 }, { x: 0, y: 30 }]
    const r = pathRemainingLength(path, { x: 0, y: 0 })
    expect(r.steps).toBeCloseTo(30)
  })

  it('空路径 / 单点返回零', () => {
    expect(pathRemainingLength([])).toEqual({ steps: 0, waypoints: 0 })
    expect(pathRemainingLength([{ x: 1, y: 2 }])).toEqual({ steps: 0, waypoints: 0 })
  })

  it('坏坐标的点跳过，不产出 NaN', () => {
    const r = pathRemainingLength([{ x: 0, y: 0 }, { x: NaN, y: 5 }, { x: 0, y: 10 }])
    expect(Number.isFinite(r.steps)).toBe(true)
    expect(r.steps).toBeCloseTo(10)
  })
})
