import { describe, expect, it } from 'vitest'
import { MILESTONES, milestoneAt, milestoneBonusAt, milestonesUpTo } from '../shared/milestone'

describe('每10级里程碑奖励（demo 自创）', () => {
  it('10 的倍数有里程碑，其他等级没有', () => {
    expect(milestoneAt(10)?.title).toContain('10')
    expect(milestoneAt(11)).toBeNull()
    expect(milestoneAt(20)?.title).toContain('20')
    expect(MILESTONES.length).toBeGreaterThanOrEqual(4)
  })

  it('里程碑属性奖励随等级累积', () => {
    const b10 = milestoneBonusAt(10)
    const b20 = milestoneBonusAt(20)
    expect(b20.wuli).toBeGreaterThan(b10.wuli)
    expect(b20.tizhi).toBeGreaterThan(b10.tizhi)
    expect(milestoneBonusAt(1)).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
  })

  it('milestonesUpTo 按等级升序给出已达成的里程碑', () => {
    expect(milestonesUpTo(25).map((m) => m.level)).toEqual([10, 20])
    expect(milestonesUpTo(9)).toEqual([])
  })

  it('脏等级不抛错也不发奖励', () => {
    expect(milestoneAt(Number.NaN)).toBeNull()
    expect(milestoneAt(-10)).toBeNull()
    expect(milestoneBonusAt(Number.POSITIVE_INFINITY)).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
    expect(milestonesUpTo(undefined as unknown as number)).toEqual([])
  })
})
