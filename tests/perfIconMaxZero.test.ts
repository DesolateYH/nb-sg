import { describe, it, expect, vi, afterEach } from 'vitest'
import { iconRow } from '../client/render/statusIcons'

afterEach(() => vi.restoreAllMocks())

describe('iconRow 上限为 0 时早退', () => {
  it('不显示任何图标时不跑 filter/sort/map', () => {
    const filter = vi.spyOn(Array.prototype, 'filter')
    const sort = vi.spyOn(Array.prototype, 'sort')
    const out = iconRow([{ id: 'zhongdu', remain: 3, mag: 3, stacks: 1 }], 0)
    expect(filter).not.toHaveBeenCalled()
    expect(out).toEqual([])
    expect(sort).not.toHaveBeenCalled()
  })

  it('负数/NaN 上限也归零，行为与旧实现一致', () => {
    expect(iconRow([{ id: 'zhongdu', remain: 3, mag: 3, stacks: 1 }], -1)).toEqual([])
    expect(iconRow([{ id: 'zhongdu', remain: 3, mag: 3, stacks: 1 }], NaN)).toEqual([])
  })
})
