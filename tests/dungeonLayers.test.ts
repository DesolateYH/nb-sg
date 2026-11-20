import { describe, it, expect } from 'vitest'
import {
  layerEntryLevel, layerHpMul, layerName, layerRewardMul, nextLayer,
} from '../shared/dungeonLayers'
import { DUNGEON_DEFS } from '../shared/dungeon'

describe('秘境分层', () => {
  it('层名是一~三的中文，坏层号给空串', () => {
    expect(layerName(1)).toBe('第一层')
    expect(layerName(2)).toBe('第二层')
    expect(layerName(0)).toBe('')
    expect(layerName(NaN)).toBe('')
  })

  it('同一副本越深层怪越硬、奖励越高', () => {
    expect(layerHpMul(2)).toBeGreaterThan(layerHpMul(1))
    expect(layerRewardMul(3)).toBeGreaterThan(layerRewardMul(1))
    expect(layerHpMul(0)).toBe(1)
    expect(layerRewardMul(0)).toBe(1)
  })

  it('层推荐等级随层递增；坏输入回落入口等级', () => {
    expect(layerEntryLevel(10, 1)).toBe(10)
    expect(layerEntryLevel(10, 3)).toBeGreaterThan(10)
    expect(layerEntryLevel(10, NaN)).toBe(10)
  })

  it('nextLayer 在层内进下一层，末层返回 0 表示通关', () => {
    const def = DUNGEON_DEFS['xigu_xianguan'] // 2 层
    expect(nextLayer(def.id, 1)).toBe(2)
    expect(nextLayer(def.id, def.layers)).toBe(0)
    expect(nextLayer('nope' as never, 1)).toBe(0)
  })

  it('超大有限层号不溢出：夹到上限，推荐等级与乘数都有限', () => {
    expect(Number.isFinite(layerEntryLevel(10, 1e308))).toBe(true)
    expect(layerEntryLevel(10, 1e308)).toBe(layerEntryLevel(10, 99))
    expect(layerHpMul(1e308)).toBe(layerHpMul(99))
    expect(Number.isFinite(layerRewardMul(1e308))).toBe(true)
  })

  it('所有乘数有限且为正', () => {
    for (const l of [0, 1, 2, 3, 99]) {
      expect(Number.isFinite(layerHpMul(l)) && layerHpMul(l) > 0).toBe(true)
      expect(Number.isFinite(layerRewardMul(l)) && layerRewardMul(l) > 0).toBe(true)
    }
  })
})
