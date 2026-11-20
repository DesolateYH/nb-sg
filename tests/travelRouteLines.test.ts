import { describe, it, expect } from 'vitest'
import { routeLines } from '../client/ui/travelGuide'
import { travelEdges } from '../shared/travel'
import { WAYSTATIONS } from '../shared/waystation'

describe('传送网络线图元 routeLines', () => {
  it('没踏勘任何驿站时没有可画的线', () => {
    expect(routeLines([])).toEqual([])
  })

  it('只画两端都踏勘过的边（可达网络）', () => {
    const all = WAYSTATIONS.map((w) => w.id)
    const lines = routeLines(all)
    expect(lines).toHaveLength(travelEdges().length)
    for (const l of lines) {
      expect(typeof l.x1).toBe('number')
      expect(typeof l.y1).toBe('number')
      expect(typeof l.x2).toBe('number')
      expect(typeof l.y2).toBe('number')
      expect(Number.isFinite(l.x1 + l.y1 + l.x2 + l.y2)).toBe(true)
    }
  })

  it('只踏勘中心村时没有线（没有两端都亮起的边）', () => {
    expect(routeLines(['cun'])).toEqual([])
  })

  it('坐标取自驿站表，不另开坐标表', () => {
    const all = WAYSTATIONS.map((w) => w.id)
    const lines = routeLines(all)
    const pts = new Set(WAYSTATIONS.map((w) => `${w.x},${w.y}`))
    for (const l of lines) {
      expect(pts.has(`${l.x1},${l.y1}`)).toBe(true)
      expect(pts.has(`${l.x2},${l.y2}`)).toBe(true)
    }
  })

  it('脏 visited 不抛错、不产 NaN', () => {
    expect(routeLines(null as unknown as string[])).toEqual([])
    const lines = routeLines(['cun', '__proto__', 'xigu1'] as string[])
    for (const l of lines) expect(Number.isFinite(l.x1 + l.y1 + l.x2 + l.y2)).toBe(true)
  })
})
