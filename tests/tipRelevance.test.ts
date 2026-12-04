import { describe, expect, it } from 'vitest'
import { relevantTips } from '../client/ui/tipRelevance'
import { TIPS } from '../client/ui/tipCatalog'
import { tipIndexAt } from '../client/ui/tipRotate'

/**
 * 小贴士按玩家当下的状态过滤。背包里没有金创药时，「按 X 用金创药」按了也没用，
 * 不该轮到它；有药时照常轮换。
 */
describe('relevantTips — 按状态过滤小贴士', () => {
  it('有金创药时原样返回同一张表，不做额外分配', () => {
    expect(relevantTips(TIPS, 3)).toBe(TIPS)
  })

  it('没有金创药时去掉「用金创药」那条，其余顺序不变', () => {
    const out = relevantTips(TIPS, 0)
    expect(out.some((t) => t.id === 'medicine')).toBe(false)
    expect(out.map((t) => t.id)).toEqual(TIPS.filter((t) => t.id !== 'medicine').map((t) => t.id))
  })

  it('坏读数（NaN、负数、Infinity）按没有药处理', () => {
    for (const bad of [NaN, -1, Infinity]) {
      expect(relevantTips(TIPS, bad).some((t) => t.id === 'medicine')).toBe(false)
    }
  })

  it('过滤后的表照常轮换，下标落在过滤后的表内', () => {
    const out = relevantTips(TIPS, 0)
    expect(tipIndexAt(out, 0)).toBe(0)
    expect(out[tipIndexAt(out, 0)].id).toBe(TIPS[0].id)
  })
})
