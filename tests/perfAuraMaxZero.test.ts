import { describe, it, expect, vi, afterEach } from 'vitest'
import { auraFor } from '../client/render/statusAura'

afterEach(() => vi.restoreAllMocks())

describe('auraFor 上限为 0 时早退', () => {
  it('不画光环时不建 Map、不排序', () => {
    const sort = vi.spyOn(Array.prototype, 'sort')
    const out = auraFor([
      { id: 'zhongdu', remain: 3, mag: 3, stacks: 1 },
      { id: 'hunmi', remain: 3, mag: 0, stacks: 1 },
    ], 0)
    expect(sort).not.toHaveBeenCalled()
    expect(out).toEqual([])
  })

  it('负数/NaN 上限同样归零', () => {
    expect(auraFor([{ id: 'zhongdu', remain: 3, mag: 3, stacks: 1 }], -1)).toEqual([])
    expect(auraFor([{ id: 'zhongdu', remain: 3, mag: 3, stacks: 1 }], NaN)).toEqual([])
  })
})
