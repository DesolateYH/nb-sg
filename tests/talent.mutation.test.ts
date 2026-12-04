import { describe, expect, it } from 'vitest'
import {
  TALENT_ATTR_CAP, TALENT_POINT_CAP, TALENT_START_LEVEL, allocatePoint, talentBonus,
  talentPointsAt, type TalentAlloc, type TalentState,
} from '../shared/talent'

const ZERO = { wuli: 0, zhili: 0, tizhi: 0, minjie: 0 }
const empty = (): TalentState => ({ alloc: { ...ZERO }, spent: 0 })

describe('天赋变异硬化（talent）', () => {
  it('等级发点的常量边界被钉住', () => {
    expect(TALENT_START_LEVEL).toBe(5)
    expect(TALENT_POINT_CAP).toBe(50)
    expect(TALENT_ATTR_CAP).toBe(20)
    expect(talentPointsAt(53)).toBe(49)
    expect(talentPointsAt(54)).toBe(50)
  })

  it('非整数等级先下取整再发点（5.5 级 = 5 级，发 1 点）', () => {
    expect(talentPointsAt(5.5)).toBe(1)
    expect(talentPointsAt(4.9)).toBe(0)
  })

  it('加成按整数计：小数被下取整，负数与非有限值记 0', () => {
    expect(talentBonus({ wuli: 2.7, zhili: 1.2 } as Partial<TalentAlloc>))
      .toEqual({ wuli: 2, zhili: 1, tizhi: 0, minjie: 0 })
    expect(talentBonus({ wuli: -3 } as Partial<TalentAlloc>)).toEqual(ZERO)
    expect(talentBonus({ wuli: Infinity } as Partial<TalentAlloc>)).toEqual(ZERO)
  })

  it('非数字字符串不被当成点数', () => {
    expect(talentBonus({ wuli: '5' } as unknown as Partial<TalentAlloc>)).toEqual(ZERO)
  })

  it('null / undefined 分配视为全零，不抛错', () => {
    expect(talentBonus(null)).toEqual(ZERO)
    expect(talentBonus(undefined)).toEqual(ZERO)
  })

  it('非有限的可用点数不发放分配', () => {
    expect(allocatePoint(empty(), 'wuli', Number.NaN)).toEqual(empty())
  })

  it('state 为 null 时按空状态起算（可选链，不抛错）', () => {
    const s = allocatePoint(null as unknown as TalentState, 'wuli', 10)
    expect(s.alloc.wuli).toBe(1)
    expect(s.spent).toBe(1)
  })

  it('单属性在上限前一点仍可再投 1 点到上限', () => {
    const s: TalentState = { alloc: { wuli: 19, zhili: 0, tizhi: 0, minjie: 0 }, spent: 19 }
    const next = allocatePoint(s, 'wuli', 30)
    expect(next.alloc.wuli).toBe(20)
    expect(next.spent).toBe(20)
  })

  it('单属性恰好到上限时再投无效（>= 而非 >）', () => {
    const s: TalentState = { alloc: { wuli: 20, zhili: 0, tizhi: 0, minjie: 0 }, spent: 20 }
    expect(allocatePoint(s, 'wuli', 30)).toEqual(s)
  })

  it('未知属性名即使有点数也不写入任何字段', () => {
    expect(allocatePoint(empty(), 'unknown' as keyof TalentAlloc, 10)).toEqual(empty())
  })

  it('已花点数恰好等于可用点数时无效（>= 而非 >）', () => {
    const s: TalentState = { alloc: { wuli: 2, zhili: 0, tizhi: 0, minjie: 0 }, spent: 2 }
    expect(allocatePoint(s, 'zhili', 2)).toEqual(s)
  })
})
