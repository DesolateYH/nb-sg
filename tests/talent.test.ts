import { describe, expect, it } from 'vitest'
import {
  TALENT_ATTR_CAP, allocatePoint, respecTalent, talentBonus, talentPointsAt,
  type TalentAlloc, type TalentState,
} from '../shared/talent'

const empty = (): TalentState => ({ alloc: { wuli: 0, zhili: 0, tizhi: 0, minjie: 0 }, spent: 0 })

describe('天赋：等级发放点数与四属性分配', () => {
  it('1~4 级没有点数，5 级起每级 1 点，封顶 50 点', () => {
    expect(talentPointsAt(1)).toBe(0)
    expect(talentPointsAt(4)).toBe(0)
    expect(talentPointsAt(5)).toBe(1)
    expect(talentPointsAt(20)).toBe(16)
    expect(talentPointsAt(1000)).toBe(50)
  })

  it('非有限等级按 1 级处理，不越权发点', () => {
    expect(talentPointsAt(Number.NaN)).toBe(0)
    expect(talentPointsAt(Number.POSITIVE_INFINITY)).toBe(0)
    expect(talentPointsAt(-5)).toBe(0)
  })

  it('分配 1 点到武力：spent 与 alloc 同步增加', () => {
    const s = allocatePoint(empty(), 'wuli', 10)
    expect(s.alloc.wuli).toBe(1)
    expect(s.spent).toBe(1)
    expect(talentBonus(s.alloc)).toEqual({ wuli: 1, zhili: 0, tizhi: 0, minjie: 0 })
  })

  it('点数用尽或单属性到上限时分配无效，原状态不变', () => {
    const s = allocatePoint(empty(), 'tizhi', 0)
    expect(s).toEqual(empty())
    const full: TalentState = {
      alloc: { wuli: TALENT_ATTR_CAP, zhili: 0, tizhi: 0, minjie: 0 }, spent: TALENT_ATTR_CAP,
    }
    expect(allocatePoint(full, 'wuli', 100)).toEqual(full)
  })

  it('非法属性名 / 脏 spent 不写坏状态', () => {
    const s = empty()
    expect(allocatePoint(s, 'unknown' as keyof TalentAlloc, 10)).toEqual(s)
    const dirty: TalentState = { alloc: s.alloc, spent: Number.NaN }
    expect(allocatePoint(dirty, 'wuli', 10).spent).toBe(1)
  })

  it('重置清空分配与已花点数', () => {
    const s = allocatePoint(empty(), 'minjie', 10)
    expect(respecTalent(s)).toEqual(empty())
  })
})
