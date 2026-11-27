import { describe, it, expect } from 'vitest'
import { edgeKey, gateCoherence } from '../shared/world/gateCoherence'

describe('gateCoherence R1 核心：无向归一与分歧报告', () => {
  it('edgeKey 把两端排序成无向键，交换一致；坏端点返回 null', () => {
    expect(edgeKey('zhongzhou', 'beimo')).toBe('beimo|zhongzhou')
    expect(edgeKey('beimo', 'zhongzhou')).toBe('beimo|zhongzhou')
    expect(edgeKey('toString', 'beimo')).toBeNull()
    expect(edgeKey('beimo', 'beimo')).toBeNull()
    expect(edgeKey(null, 'beimo')).toBeNull()
  })

  it('gateCoherence 把两张图的 12 条边归一成同一组无向键，报告价费与开放分歧', () => {
    const r = gateCoherence(0)
    expect(r.tick).toBe(0)
    expect(r.pairs).toHaveLength(12)
    expect(r.matched).toBe(12)
    expect(r.gateOnly).toBe(0)
    expect(r.travelOnly).toBe(0)

    const tian = r.pairs.find((p) => p.key === 'tianqiong|zhongzhou')!
    expect(tian.gateId).toBe('g-tianqiong-zhongzhou')
    expect(tian.travelId).toBe('gate-tianqiong-zhongzhou')
    expect(tian.gateName).toBe('天中关')
    expect(tian.toll).toBe(30)
    expect(tian.fee).toBe(50)
    expect(tian.priceDelta).toBe(20)
    expect(tian.gateOpen).toBe(false)
    expect(tian.travelOpen).toBe(true)
    expect(tian.openDiff).toBe(true)

    const xizhong = r.pairs.find((p) => p.key === 'xichui|zhongzhou')!
    expect(xizhong.priceDelta).toBe(0)
    expect(r.priceDivergences).toBe(9)
    expect(r.openDivergences).toBe(2)
  })
})
