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
})
