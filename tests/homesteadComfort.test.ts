import { describe, it, expect } from 'vitest'
import {
  charmScore,
  comfortTier,
  comfortPermille,
  comfortLabel,
  totalBonusPermille,
  comfortDetail,
} from '../shared/homestead/comfort'
import type { HomesteadLayout, PlacedBuilding } from '../shared/homestead/types'

const b = (id: PlacedBuilding['id'], level = 1): PlacedBuilding => ({ id, gx: 0, gy: 0, level })
const home = (buildings: PlacedBuilding[]): HomesteadLayout => ({ buildings, expansions: 0 })

describe('家园装饰与舒适度', () => {
  it('装饰分只统计装饰条目，非装饰与坏条目为 0', () => {
    expect(charmScore(home([b('shiliu'), b('denglong'), b('jingshi')]))).toBe(8)
    expect(charmScore(home([b('zhuzhai', 3), b('liangtian', 3)]))).toBe(0)
    expect(charmScore(home([null as never, { id: 'nope' as never, gx: 0, gy: 0, level: 1 }]))).toBe(0)
    expect(charmScore(null as never)).toBe(0)
  })

  it('舒适档位按阈值分段，坏输入退化为 0', () => {
    expect(comfortTier(0)).toBe(0)
    expect(comfortTier(1)).toBe(1)
    expect(comfortTier(3)).toBe(1)
    expect(comfortTier(4)).toBe(2)
    expect(comfortTier(6)).toBe(2)
    expect(comfortTier(7)).toBe(3)
    expect(comfortTier(10)).toBe(3)
    expect(comfortTier(11)).toBe(4)
    expect(comfortTier(1000)).toBe(4)
    expect(comfortTier(Number.NaN)).toBe(0)
    expect(comfortTier(-3)).toBe(0)
    expect(comfortTier(2.5)).toBe(0)
  })

  it('舒适加成千分比 1000..1200，坏档位中性', () => {
    expect(comfortPermille(0)).toBe(1000)
    expect(comfortPermille(1)).toBe(1050)
    expect(comfortPermille(4)).toBe(1200)
    expect(comfortPermille(-1)).toBe(1000)
    expect(comfortPermille(99)).toBe(1200)
    expect(comfortPermille(Number.NaN)).toBe(1000)
  })

  it('风水与舒适合成为单一加成：只在 1000 之上相加，封顶 1500', () => {
    expect(totalBonusPermille(1000, 1000)).toBe(1000)
    expect(totalBonusPermille(1200, 1100)).toBe(1300)
    expect(totalBonusPermille(880, 1050)).toBe(930)
    expect(totalBonusPermille(1200, 1200)).toBe(1400)
    expect(totalBonusPermille(100000, 1200)).toBe(1500)
    expect(totalBonusPermille(Number.NaN, 1200)).toBe(1200)
    expect(totalBonusPermille(1200, Number.NaN)).toBe(1200)
  })

  it('档位文案每档不同且非空', () => {
    const labels = [0, 1, 2, 3, 4].map(comfortLabel)
    expect(new Set(labels).size).toBe(5)
    for (const l of labels) expect(l.length).toBeGreaterThan(0)
    expect(comfortLabel(Number.NaN)).toBe(comfortLabel(0))
  })

  it('detail 的四个字段互相自洽', () => {
    const l = home([b('shuijing'), b('shiliu'), b('denglong')])
    const d = comfortDetail(l)
    expect(d.charm).toBe(charmScore(l))
    expect(d.tier).toBe(comfortTier(d.charm))
    expect(d.permille).toBe(comfortPermille(d.tier))
    expect(d.label).toBe(comfortLabel(d.tier))
    expect(comfortDetail(null as never).charm).toBe(0)
  })
})
