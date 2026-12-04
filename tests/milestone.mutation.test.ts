import { describe, expect, it } from 'vitest'
import { MILESTONES, milestoneAt, milestonesUpTo } from '../shared/milestone'

describe('milestone 变异硬化：等级取整与「已达成」的闭区间', () => {
  it('小数等级向下取整后再匹配整十级（10.5 视为 10 级）', () => {
    expect(milestoneAt(10.5)?.level).toBe(10)
    expect(milestoneAt(10.5)).toEqual(MILESTONES[0])
  })

  it('恰好等于某里程碑等级时算已达成（10 级即得 10 级里程碑）', () => {
    expect(milestonesUpTo(10)).toEqual([MILESTONES[0]])
    expect(milestonesUpTo(9)).toEqual([])
  })
})
