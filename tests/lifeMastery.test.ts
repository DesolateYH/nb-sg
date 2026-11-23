import { describe, it, expect } from 'vitest'
import {
  MASTERY_XP, MAX_MASTERY_LEVEL, masteryLevel, masteryBonusPct,
  xpToNext, masteryProgress,
} from '../shared/lifeMastery'

describe('生活专精成长', () => {
  it('十级经验阈值表从 0 起严格递增，满级 10', () => {
    expect(MAX_MASTERY_LEVEL).toBe(10)
    expect(MASTERY_XP).toHaveLength(10)
    expect(MASTERY_XP[0]).toBe(0)
    for (let i = 1; i < MASTERY_XP.length; i++) {
      expect(MASTERY_XP[i]!).toBeGreaterThan(MASTERY_XP[i - 1]!)
    }
  })

  it('经验落在阈值当场升级；坏经验按 1 级', () => {
    expect(masteryLevel(0)).toBe(1)
    expect(masteryLevel(39)).toBe(1)
    expect(masteryLevel(40)).toBe(2)
    expect(masteryLevel(100)).toBe(3)
    expect(masteryLevel(1079)).toBe(9)
    expect(masteryLevel(1080)).toBe(10)
    expect(masteryLevel(99999)).toBe(10)
    for (const bad of [-1, 1.5, NaN, Infinity, '40', null, undefined] as any[]) {
      expect(masteryLevel(bad)).toBe(1)
    }
  })

  it('加成是整数百分比：1 级 0%，每级 +2%，满级 18%；坏等级 0%', () => {
    expect(masteryBonusPct(1)).toBe(0)
    expect(masteryBonusPct(2)).toBe(2)
    expect(masteryBonusPct(10)).toBe(18)
    for (const bad of [0, 11, -1, 1.5, NaN, Infinity, '3', null] as any[]) {
      expect(masteryBonusPct(bad)).toBe(0)
    }
  })

  it('到下一级还差多少：满级为 0，坏经验按 0 经验起算', () => {
    expect(xpToNext(0)).toBe(40)
    expect(xpToNext(20)).toBe(20)
    expect(xpToNext(40)).toBe(60)
    expect(xpToNext(1080)).toBe(0)
    expect(xpToNext(99999)).toBe(0)
    for (const bad of [-1, 1.5, NaN, '20', null] as any[]) expect(xpToNext(bad)).toBe(40)
  })

  it('进度 = 本经验档内已得/需得，满级恒为 100%', () => {
    expect(masteryProgress(0)).toEqual({ level: 1, cur: 0, need: 40, pct: 0 })
    expect(masteryProgress(20)).toEqual({ level: 1, cur: 20, need: 40, pct: 0.5 })
    expect(masteryProgress(40)).toEqual({ level: 2, cur: 0, need: 60, pct: 0 })
    expect(masteryProgress(70)).toEqual({ level: 2, cur: 30, need: 60, pct: 0.5 })
    expect(masteryProgress(1080)).toEqual({ level: 10, cur: 0, need: 0, pct: 1 })
    expect(masteryProgress(99999)).toEqual({ level: 10, cur: 0, need: 0, pct: 1 })
    for (const bad of [NaN, '20', null, -1] as any[]) {
      expect(masteryProgress(bad)).toEqual({ level: 1, cur: 0, need: 40, pct: 0 })
    }
  })

  it('等级和加成都随经验/等级单调不降', () => {
    let prevLv = 0
    for (let xp = 0; xp <= 1200; xp += 7) {
      const lv = masteryLevel(xp)
      expect(lv).toBeGreaterThanOrEqual(prevLv)
      prevLv = lv
    }
    let prevPct = -1
    for (let lv = 1; lv <= 10; lv++) {
      const pct = masteryBonusPct(lv)
      expect(pct).toBeGreaterThanOrEqual(prevPct)
      prevPct = pct
    }
  })
})
