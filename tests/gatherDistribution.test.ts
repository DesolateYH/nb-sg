import { describe, it, expect } from 'vitest'
import { GATHER_NODES } from '../shared/gather'
import { ringAt } from '../shared/map'

const ITEM_RING: Record<string, string> = {
  zhusun: 'bamboo',
  lugen: 'creek',
  canyu: 'ruins',
  chitiekuang: 'scree',
}

describe('gatherDistribution', () => {
  it('共 44 个采集点，四带各 11 个', () => {
    expect(GATHER_NODES.length).toBe(44)
    const counts: Record<string, number> = {}
    for (const n of GATHER_NODES) counts[n.item] = (counts[n.item] ?? 0) + 1
    for (const item of Object.keys(ITEM_RING)) expect(counts[item]).toBe(11)
  })
  it('每个采集点的 ringAt 与所属带一致', () => {
    for (const n of GATHER_NODES) {
      expect(ringAt(n.x, n.y), n.id).toBe(ITEM_RING[n.item])
    }
  })

  it('非有限坐标退化成中心村地带，不把坏快照误判成最外环', () => {
    // 与 weatherAt 对非有限 tick 退化成晴天同一口径：坏读数要落到安全的第一档。
    // NaN 会让四次半径比较全为假，旧实现直接掉进最后的 'scree' —— 等于把
    // 坏坐标说成最外围、最危险的一带，下游按它挑地表/怪种/道具全跟着错。
    for (const bad of [NaN, Infinity, -Infinity]) {
      expect(ringAt(bad, bad)).toBe('bamboo')
      expect(ringAt(bad, 0)).toBe('bamboo')
      expect(ringAt(0, bad)).toBe('bamboo')
    }
  })
})
