import { describe, it, expect } from 'vitest'
import { travelNetworkMarks } from '../client/ui/travelGuide'
import { routeLines, caravanMarks } from '../client/ui/travelGuide'
import { worldMapLayout } from '../client/ui/worldMap'

describe('交通网综合图元 travelNetworkMarks', () => {
  const layout = worldMapLayout(1280, 720)
  const all = ['cun', 'xigu1', 'xigu2', 'xigu3', 'xigu4', 'guji1', 'guji2', 'guji3', 'guji4']

  it('把连线与商队标记合在一起，字段齐全', () => {
    const marks = travelNetworkMarks(all, 0, layout)
    expect(marks).toHaveLength(routeLines(all).length + caravanMarks(0, layout).length)
    for (const m of marks) {
      expect(typeof m.kind).toBe('string')
      expect(Number.isFinite(m.x)).toBe(true)
      expect(Number.isFinite(m.y)).toBe(true)
    }
  })

  it('kind 只有 line 与 caravan 两种', () => {
    for (const m of travelNetworkMarks(all, 0, layout)) {
      expect(['line', 'caravan']).toContain(m.kind)
    }
  })

  it('没踏勘驿站时只有商队标记，没有连线', () => {
    const marks = travelNetworkMarks([], 0, layout)
    expect(marks.length).toBeGreaterThan(0)
    for (const m of marks) expect(m.kind).toBe('caravan')
  })

  it('确定性：同一输入两次相等', () => {
    expect(travelNetworkMarks(all, 5, layout)).toEqual(travelNetworkMarks(all, 5, layout))
  })

  it('脏 visited 不抛错、不产 NaN', () => {
    const marks = travelNetworkMarks(null as unknown as string[], NaN, layout)
    for (const m of marks) expect(Number.isFinite(m.x + m.y)).toBe(true)
  })
})
