import { describe, expect, it } from 'vitest'
import { questArrowTo } from '../client/ui/questArrow'

describe('questArrowTo — 追踪目标的边缘指引箭头', () => {
  const view = { x: 0, y: 0, w: 800, h: 600 }

  it('目标在视野内不画箭头', () => {
    expect(questArrowTo(view, 400, 300, 400, 300)).toBeNull()
  })

  it('目标在视野外给出箭头位置、朝向与距离', () => {
    const a = questArrowTo(view, 400, 300, 2000, 300)
    expect(a).not.toBeNull()
    expect(a!.x).toBeGreaterThanOrEqual(0)
    expect(a!.x).toBeLessThanOrEqual(800)
    expect(Number.isFinite(a!.angle)).toBe(true)
    expect(a!.distance).toBe('1600')
  })

  it('坏目标坐标返回 null', () => {
    expect(questArrowTo(view, 400, 300, NaN, 300)).toBeNull()
    expect(questArrowTo(view, 400, 300, 2000, Infinity)).toBeNull()
  })
})
