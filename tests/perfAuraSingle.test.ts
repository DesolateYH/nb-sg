import { describe, it, expect, vi, afterEach } from 'vitest'
import { auraFor } from '../client/render/statusAura'

/**
 * 性能：auraFor 对一个状态也要建 Map、展开成数组、sort 一次。
 * 0/1 个元素时排序是纯无用功（结果与顺序无关），跳过即可。
 */
afterEach(() => vi.restoreAllMocks())

describe('auraFor 单状态不排序', () => {
  it('只有一个状态时一次 sort 都不做，结果不变', () => {
    const spy = vi.spyOn(Array.prototype, 'sort')
    const out = auraFor([{ id: 'zhongdu', remain: 3, mag: 3, stacks: 1 }])
    expect(spy).not.toHaveBeenCalled()
    expect(out).toHaveLength(1)
    expect(out[0]!.id).toBe('zhongdu')
  })

  it('两个状态时仍排序，按优先级定序', () => {
    const out = auraFor([
      { id: 'zhuihun', remain: 3, mag: 5, stacks: 1 },
      { id: 'hunmi', remain: 2, mag: 0, stacks: 1 },
    ])
    expect(out.map((a) => a.id)).toEqual(['hunmi', 'zhuihun'])
  })
})
