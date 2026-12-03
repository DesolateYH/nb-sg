import { describe, it, expect } from 'vitest'
import {
  planExpand, planPlace, planRemove, planUpgrade,
} from '../shared/homestead/action'
import { homesteadLevel } from '../shared/homestead/expansion'
import { upgradeCost } from '../shared/homestead/upgrade'
import { expansionCost } from '../shared/homestead/expansion'

/** 扩到 8 次 → 家园 9 级 → 整块 12×12 都解锁，测试不必先攒繁荣度 */
const FULL = { buildings: [], expansions: 8 }

describe('家园动作权威判定 · 摆', () => {
  it('钱够就摆下，并按目录造价计费', () => {
    const r = planPlace(FULL, 1000, 'zhuzhai', 4, 4)
    expect(r.ok).toBe(true)
    expect(r.cost).toBe(200)
    expect(r.layout.buildings).toEqual([{ id: 'zhuzhai', gx: 4, gy: 4, level: 1 }])
  })

  it('失败一律不改布局、不计费', () => {
    const bad = [
      planPlace(FULL, 199, 'zhuzhai', 4, 4), // 钱不够
      planPlace(FULL, NaN, 'zhuzhai', 4, 4), // NaN 不能白拿
      planPlace(FULL, 1000, 'toString', 4, 4), // 原型键
      planPlace(FULL, 1000, 'zhuzhai', 1.5, 4), // 小数坐标
      planPlace(FULL, 1000, 'zhuzhai', 99, 4), // 越界
    ]
    for (const r of bad) {
      expect(r.ok).toBe(false)
      expect(r.cost).toBe(0)
      expect(r.layout).toBe(FULL)
      expect(r.reason.length).toBeGreaterThan(0)
    }
  })

  it('重叠与「地块没解锁」都拦得住', () => {
    const first = planPlace(FULL, 1000, 'zhuzhai', 4, 4)
    const overlap = planPlace(first.layout, 1000, 'cangku', 5, 4)
    expect(overlap.ok).toBe(false)
    expect(overlap.reason).toContain('重叠')

    const lv1 = { buildings: [], expansions: 0 }
    expect(homesteadLevel(lv1)).toBe(1)
    const outside = planPlace(lv1, 1000, 'zhuzhai', 0, 0)
    expect(outside.ok).toBe(false)
    expect(outside.reason).toContain('地块')
  })
})

describe('家园动作权威判定 · 升级与拆除', () => {
  it('升一格要按 upgradeCost 计费，钱不够原样返回', () => {
    const laid = planPlace(FULL, 5000, 'zhuzhai', 4, 4).layout
    const cost = upgradeCost('zhuzhai', 1)
    const ok = planUpgrade(laid, cost, 4, 4)
    expect(ok.ok).toBe(true)
    expect(ok.cost).toBe(cost)
    expect(ok.layout.buildings[0].level).toBe(2)

    const poor = planUpgrade(laid, cost - 1, 4, 4)
    expect(poor.ok).toBe(false)
    expect(poor.reason).toBe('五铢不够')
    expect(poor.layout).toBe(laid)
  })

  it('装饰固定 1 级，没建筑给「没有建筑」', () => {
    const laid = planPlace(FULL, 1000, 'shiliu', 4, 4).layout
    expect(planUpgrade(laid, 9999, 4, 4).reason).toBe('已达上限')
    expect(planRemove(laid, 8, 8).reason).toBe('没有建筑')
  })

  it('拆掉一格上的那栋，不退钱', () => {
    const laid = planPlace(FULL, 1000, 'zhuzhai', 4, 4).layout
    const r = planRemove(laid, 5, 5)
    expect(r.ok).toBe(true)
    expect(r.cost).toBe(0)
    expect(r.layout.buildings).toEqual([])
  })
})

describe('家园动作权威判定 · 扩建', () => {
  it('按 expansionCost 计费，钱不够/满级都拦', () => {
    const base = { buildings: [], expansions: 0 }
    const cost = expansionCost(1)
    const ok = planExpand(base, cost)
    expect(ok.ok).toBe(true)
    expect(ok.cost).toBe(cost)
    expect(ok.layout.expansions).toBe(1)

    expect(planExpand(base, cost - 1).reason).toBe('五铢不够')
    expect(planExpand(base, NaN).ok).toBe(false)
    expect(planExpand(FULL, 999999).reason).toBe('家园已满级')
  })

  it('失败时布局原样返回（同一引用，不半改）', () => {
    const base = { buildings: [], expansions: 0 }
    expect(planExpand(base, 0).layout).toBe(base)
    expect(planExpand(base, 0).cost).toBe(0)
  })
})
