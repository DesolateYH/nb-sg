import { describe, expect, it } from 'vitest'
import { layoutChanges } from '../shared/homestead/layoutChanges'
import type { HomesteadLayout } from '../shared/homestead/types'

const L = (buildings: HomesteadLayout['buildings']): HomesteadLayout => ({ buildings, expansions: 0 })

describe('homesteadLayoutChanges 布局改动统计', () => {
  it('按「建筑 + 格子」比对：新增、拆除、升级各数几栋', () => {
    const before = L([
      { id: 'liangtian', gx: 0, gy: 0, level: 1 },
      { id: 'zhuzhai', gx: 4, gy: 0, level: 1 },
    ])
    const after = L([
      { id: 'liangtian', gx: 0, gy: 0, level: 2 }, // 升级
      { id: 'zhuzhai', gx: 8, gy: 0, level: 1 }, // 换了格子：原处拆除、新处新增
    ])
    expect(layoutChanges(before, after)).toEqual({ added: 1, removed: 1, upgraded: 1 })
  })

  it('完全相同的两份布局没有任何改动', () => {
    const a = L([{ id: 'liangtian', gx: 0, gy: 0, level: 1 }])
    expect(layoutChanges(a, L([{ id: 'liangtian', gx: 0, gy: 0, level: 1 }]))).toEqual({
      added: 0,
      removed: 0,
      upgraded: 0,
    })
  })

  it('任一方为 null 时按空家园算，降级不抛错', () => {
    const a = L([{ id: 'liangtian', gx: 0, gy: 0, level: 1 }])
    expect(layoutChanges(null, a)).toEqual({ added: 1, removed: 0, upgraded: 0 })
    expect(layoutChanges(a, null)).toEqual({ added: 0, removed: 1, upgraded: 0 })
  })
})
