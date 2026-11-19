import { describe, it, expect } from 'vitest'
import { nearestUnvisitedWaystation, WAYSTATIONS } from '../shared/waystation'

describe('nearestUnvisitedWaystation 的坏 visited 输入', () => {
  it('visited 为 null/undefined 时退化为空，而不是在 includes 上抛错', () => {
    expect(() => nearestUnvisitedWaystation(4800, 4800, undefined as never)).not.toThrow()
    // 与 achievement.stationCount 同口径：坏形状退化成「一座都没踏勘过」
    expect(nearestUnvisitedWaystation(4800, 4800, null as never)?.id).toBe('cun')
    expect(nearestUnvisitedWaystation(4800, 4800, 'cun' as never)?.id).toBe('cun')
  })

  it('正常 visited 仍按玩家当前位置挑最近的一座未踏勘驿站', () => {
    const w = nearestUnvisitedWaystation(WAYSTATIONS[1].x, WAYSTATIONS[1].y, ['cun'])
    expect(w?.id).toBe('xigu1')
  })

  it('非有限坐标返回 null', () => {
    expect(nearestUnvisitedWaystation(NaN, 4800, ['cun'])).toBeNull()
  })
})
