import { describe, it, expect } from 'vitest'
import { caravanMarks } from '../client/ui/travelGuide'
import { caravanFleet } from '../shared/travel'
import { toMap } from '../client/ui/worldMap'
import { worldMapLayout } from '../client/ui/worldMap'

describe('商队地图标记 caravanMarks', () => {
  const layout = worldMapLayout(1280, 720)

  it('每队商队一个标记，世界坐标投影到地图坐标', () => {
    const fleet = caravanFleet(0)
    const marks = caravanMarks(0, layout)
    expect(marks).toHaveLength(fleet.length)
    for (let i = 0; i < marks.length; i++) {
      const want = toMap(fleet[i].x, fleet[i].y, layout)
      expect(marks[i].x).toBeCloseTo(want.x, 6)
      expect(marks[i].y).toBeCloseTo(want.y, 6)
    }
  })

  it('标记带 id 与朝向 dir', () => {
    for (const m of caravanMarks(0, layout)) {
      expect(typeof m.id).toBe('string')
      expect([1, -1]).toContain(m.dir)
    }
  })

  it('确定性：同一 tick 两次相等', () => {
    expect(caravanMarks(5, layout)).toEqual(caravanMarks(5, layout))
  })

  it('非有限 tick 按 0 处理', () => {
    expect(caravanMarks(NaN, layout)).toEqual(caravanMarks(0, layout))
  })
})
