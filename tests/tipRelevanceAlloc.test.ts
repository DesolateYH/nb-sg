import { afterEach, describe, expect, it, vi } from 'vitest'
import { relevantTips } from '../client/ui/tipRelevance'
import { TIPS } from '../client/ui/tipCatalog'

/**
 * Hud 每帧都会调 relevantTips。没有金创药时它每次都 filter 出一张新表，
 * 一秒 60 次白白分配。同一张表的过滤结果应当只算一次，内容与现算逐项相同。
 */
describe('relevantTips — 无药时同一张表只过滤一次', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('同一张表连续取 10 次，Array.prototype.filter 至多调一次', () => {
    const spy = vi.spyOn(Array.prototype, 'filter')
    for (let i = 0; i < 10; i++) relevantTips(TIPS, 0)
    const calls = spy.mock.calls.length
    spy.mockRestore()
    expect(calls).toBeLessThanOrEqual(1)
  })

  it('缓存命中的结果与现算的内容逐项相同', () => {
    const expected = TIPS.filter((t) => t.id !== 'medicine').map((t) => t.id)
    const first = relevantTips(TIPS, 0).map((t) => t.id)
    const again = relevantTips(TIPS, NaN).map((t) => t.id)
    expect(first).toEqual(expected)
    expect(again).toEqual(expected)
  })

  it('缓存的结果被冻结，调用方改不动它', () => {
    const out = relevantTips(TIPS, 0) as unknown as Array<{ id: string }>
    expect(Object.isFrozen(out)).toBe(true)
  })
})
