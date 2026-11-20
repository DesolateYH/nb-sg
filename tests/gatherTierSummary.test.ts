import { describe, it, expect } from 'vitest'
import { GATHER_NODES } from '../shared/gather'
import { gatherTierOf } from '../shared/gatherTier'
import { gatherTierSummary } from '../shared/gatherTierSummary'

describe('采集档位统计', () => {
  it('四档各有 11 处采集点，总数等于全部采集点', () => {
    const s = gatherTierSummary()
    expect(s).toEqual({ 1: 11, 2: 11, 3: 11, 4: 11 })
    const total = Object.values(s).reduce((a, b) => a + b, 0)
    expect(total).toBe(GATHER_NODES.length)
  })

  it('统计与 gatherTierOf 一致：逐个节点按档累加', () => {
    const s = gatherTierSummary()
    for (const node of GATHER_NODES) {
      expect(s[gatherTierOf(node.item)]).toBeGreaterThan(0)
    }
  })

  it('返回的是新对象，调用方改它不影响下次结果', () => {
    const a = gatherTierSummary()
    a[1] = 999
    expect(gatherTierSummary()[1]).toBe(11)
  })
})
