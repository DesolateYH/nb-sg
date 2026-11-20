import { describe, it, expect } from 'vitest'
import {
  HOMESTEAD_ACHIEVEMENTS,
  homesteadAchievedIds,
  homesteadAchieveCount,
  homesteadSummary,
  homesteadGuideLines,
} from '../shared/homestead/summary'
import { homesteadLevel, prosperity } from '../shared/homestead/expansion'
import { fengShuiScore, fengShuiPermille } from '../shared/homestead/fengshui'
import { comfortDetail, totalBonusPermille } from '../shared/homestead/comfort'
import type { HomesteadLayout, PlacedBuilding } from '../shared/homestead/types'

const b = (id: PlacedBuilding['id'], level = 1, gx = 0, gy = 0): PlacedBuilding => ({ id, gx, gy, level })
const home = (buildings: PlacedBuilding[]): HomesteadLayout => ({ buildings, expansions: 0 })
const view = (visits = 0) => ({ visits })

describe('家园成就与总览', () => {
  it('五条成就 id 唯一，描述写死数字', () => {
    expect(HOMESTEAD_ACHIEVEMENTS).toHaveLength(5)
    expect(new Set(HOMESTEAD_ACHIEVEMENTS.map((a) => a.id)).size).toBe(5)
    for (const a of HOMESTEAD_ACHIEVEMENTS) {
      expect(a.name.length).toBeGreaterThan(0)
      expect(/\d/.test(a.desc)).toBe(true)
    }
  })

  it('各成就在对应布局下达成，进度 need 固定', () => {
    const settled = home([b('zhuzhai', 1, 0, 0), b('shiliu', 1, 3, 0), b('denglong', 1, 4, 0), b('jingshi', 1, 5, 0)])
    const ids = homesteadAchievedIds(settled, view(0))
    expect(ids).toContain('firstHouse')
    expect(ids).toContain('threeDecor')
    expect(ids).not.toContain('visited5')
    expect(homesteadAchievedIds(home([]), view(5))).toContain('visited5')
    expect(homesteadAchievedIds(home([]), view(0))).toEqual([])
    for (const a of HOMESTEAD_ACHIEVEMENTS) {
      expect(a.progress(home([]), view(0)).need).toBeGreaterThan(0)
    }
  })

  it('自给自足要四种产出建筑齐全', () => {
    const three = home([b('liangtian', 1, 0, 0), b('guoyuan', 1, 3, 0), b('changshe', 1, 6, 0)])
    expect(homesteadAchievedIds(three, view(0))).not.toContain('fullFarm')
    const four = home([...three.buildings, b('shechi', 1, 9, 0)])
    expect(homesteadAchievedIds(four, view(0))).toContain('fullFarm')
  })

  it('成就计数 got/all 与 achievedIds 一致，坏布局不崩', () => {
    const l = home([b('zhuzhai')])
    const c = homesteadAchieveCount(l, view(0))
    expect(c.got).toBe(homesteadAchievedIds(l, view(0)).length)
    expect(c.all).toBe(5)
    expect(homesteadAchieveCount(null as never, view(0)).got).toBe(0)
    expect(homesteadAchievedIds(null as never, view(5))).toEqual(['visited5'])
  })

  it('summary 组合已有派生层，字段彼此一致', () => {
    const l = home([b('zhuzhai', 1, 0, 0), b('liangtian', 1, 3, 0), b('shiliu', 1, 6, 0)])
    const s = homesteadSummary(l, view(2))
    expect(s.level).toBe(homesteadLevel(l))
    expect(s.prosperity).toBe(prosperity(l))
    expect(s.buildings).toBe(3)
    expect(s.decor).toBe(1)
    expect(s.fengshui).toBe(fengShuiScore(l))
    expect(s.comfort.charm).toBe(comfortDetail(l).charm)
    expect(s.bonusPermille).toBe(totalBonusPermille(fengShuiPermille(s.fengshui), s.comfort.permille))
    expect(s.achieves.got).toBe(homesteadAchieveCount(l, view(2)).got)
    expect(homesteadSummary(null as never, view(0)).buildings).toBe(0)
  })

  it('引导文案逐行可读、无 NaN、关键数字在列', () => {
    const l = home([b('zhuzhai', 1, 0, 0), b('liangtian', 1, 3, 0)])
    const lines = homesteadGuideLines(homesteadSummary(l, view(1)))
    expect(lines.length).toBeGreaterThan(0)
    for (const line of lines) {
      expect(line.length).toBeGreaterThan(0)
      expect(line).not.toContain('NaN')
      expect(line).not.toContain('undefined')
    }
    expect(lines.join('\n')).toContain('五铢')
    expect(lines.join('\n')).toContain(String(homesteadLevel(l)))
  })
})
