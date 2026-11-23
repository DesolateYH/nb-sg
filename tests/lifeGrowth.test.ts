import { describe, it, expect } from 'vitest'
import {
  actionXp, xpAfterAction, requiredMastery, canDoAction, gateText, growthText,
} from '../shared/lifeGrowth'
import type { ItemId } from '../shared/types'

describe('生活专精成长事件', () => {
  it('每次行动的经验：采集 2+档位、加工 4+门槛，再加每 4 级 +1', () => {
    expect(actionXp('gather', 1, 1)).toBe(3)
    expect(actionXp('gather', 4, 1)).toBe(6)
    expect(actionXp('gather', 4, 8)).toBe(8)
    expect(actionXp('process', 1, 1)).toBe(5)
    expect(actionXp('process', 7, 1)).toBe(11)
    expect(actionXp('process', 7, 9)).toBe(13)
    for (const bad of ['walk', 'kill', '', null, 42] as any[]) expect(actionXp(bad, 1, 1)).toBe(0)
  })

  it('档位/等级/专精坏输入都安全退化，不抛错也不 NaN', () => {
    for (const bad of [0, 5, -1, 1.5, NaN, Infinity, '3', null] as any[]) {
      expect(Number.isFinite(actionXp('gather', bad, 1))).toBe(true)
      expect(Number.isFinite(actionXp('process', bad, 1))).toBe(true)
      expect(Number.isFinite(actionXp('gather', 1, bad))).toBe(true)
    }
    expect(actionXp('gather', 0, 1)).toBe(actionXp('gather', 1, 1))
    expect(actionXp('gather', 9, 1)).toBe(actionXp('gather', 4, 1))
    expect(actionXp('process', 0, 1)).toBe(actionXp('process', 1, 1))
  })

  it('经验累加：坏老经验按 0，收益随专精单调不降', () => {
    expect(xpAfterAction(20, 'gather', 1, 1)).toBe(23)
    for (const bad of [NaN, -1, '20', null] as any[]) {
      expect(xpAfterAction(bad, 'gather', 1, 1)).toBe(3)
    }
    let prev = 0
    for (let lv = 1; lv <= 10; lv++) {
      const gain = actionXp('process', 5, lv)
      expect(gain).toBeGreaterThanOrEqual(prev)
      prev = gain
    }
  })

  it('门槛：工具等级与档位、配方等级都要够', () => {
    expect(requiredMastery('gather', 'zhusun' as ItemId, 'zhulian')).toBe(1)
    expect(requiredMastery('gather', 'canyu' as ItemId, 'yuchan')).toBe(8)
    expect(requiredMastery('process', 'p_yufu' as ItemId, undefined)).toBe(7)
    expect(requiredMastery('process', 'p_huichunsan' as ItemId, undefined)).toBe(5)
    expect(requiredMastery('gather', 'toString' as ItemId, 'toString')).toBe(0)
    expect(requiredMastery('process', 'toString' as ItemId, undefined)).toBe(0)

    expect(canDoAction('gather', 'zhusun' as ItemId, 0, 'zhulian')).toBe(true)
    expect(canDoAction('gather', 'canyu' as ItemId, 0, 'zhulian')).toBe(false)
    expect(canDoAction('gather', 'canyu' as ItemId, 540, 'yuchan')).toBe(false)
    expect(canDoAction('gather', 'canyu' as ItemId, 700, 'yuchan')).toBe(true)
    expect(canDoAction('process', 'p_yufu' as ItemId, 400, undefined)).toBe(false)
    expect(canDoAction('process', 'p_yufu' as ItemId, 540, undefined)).toBe(true)
    expect(canDoAction('gather', 'canyu' as ItemId, 1080, 'toString')).toBe(false)
    expect(canDoAction('process', 'toString' as ItemId, 1080, undefined)).toBe(false)
  })

  it('门槛文案：能做 / 需几级 / 坏输入空串', () => {
    expect(gateText('gather', 'zhusun' as ItemId, 0, 'zhulian')).toBe('可以做')
    expect(gateText('gather', 'canyu' as ItemId, 0, 'zhulian')).toBe('需更高档采集工具')
    expect(gateText('process', 'p_yufu' as ItemId, 400, undefined)).toBe('需生活专精 7 级')
    expect(gateText('process', 'toString' as ItemId, 0, undefined)).toBe('')
  })

  it('成长文案把经验与专精等级说清；坏输入空串', () => {
    expect(growthText('gather', 'zhusun' as ItemId, 0, 'zhulian'))
      .toBe('采竹笋 +3 经验（生活专精 1 级）')
    expect(growthText('process', 'p_zhusi' as ItemId, 0, undefined))
      .toBe('加工竹丝 +5 经验（生活专精 1 级）')
    expect(growthText('process', 'toString' as ItemId, 0, undefined)).toBe('')
  })
})
