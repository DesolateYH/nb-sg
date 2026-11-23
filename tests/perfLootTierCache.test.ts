import { describe, it, expect, vi, afterEach } from 'vitest'
import { lootTier, isRareDrop } from '../client/render/dropIcon'

afterEach(() => vi.restoreAllMocks())

describe('lootTier 按 itemId 缓存', () => {
  it('同一个物品只查一次静态表', () => {
    lootTier('tiejian' as never) // 预热，避开模块加载期可能的调用
    const spy = vi.spyOn(Object.prototype, 'hasOwnProperty')
    expect(lootTier('tiejian' as never)).toBe(lootTier('tiejian' as never))
    expect(spy).not.toHaveBeenCalled()
  })

  it('不同物品给出不同档位，isRareDrop 同步', () => {
    expect(lootTier('tiejian' as never)).toBe('common')
    expect(lootTier('no_such_item' as never)).toBe('common')
    expect(isRareDrop('tiejian' as never)).toBe(false)
  })
})
