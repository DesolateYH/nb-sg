import { describe, it, expect } from 'vitest'
import { PROVINCES } from '../shared/world/provinces'
import {
  gateId,
  travelGraph,
  gateOpenAt,
  worldRoute,
} from '../shared/world/worldTravel'

describe('worldTravel R1 跨域路网地基', () => {
  it('gateId 无向且稳定，未知域返回 null', () => {
    expect(gateId('beimo', 'zhongzhou')).toBe(gateId('zhongzhou', 'beimo'))
    expect(gateId('beimo', 'bogus')).toBeNull()
    expect(gateId('constructor', 'beimo')).toBeNull()
  })

  it('travelGraph 是 3×3 格栅的 12 条邻接边，无自环无重复', () => {
    const edges = travelGraph()
    expect(edges).toHaveLength(12)
    const ids = edges.map((e) => e.id)
    expect(new Set(ids).size).toBe(12)
    expect(edges.every((e) => e.a !== e.b)).toBe(true)
    expect(edges.every((e) => e.fee > 0 && e.offset > 0)).toBe(true)
  })

  it('gateOpenAt 第 0 轮全开，坏 tick 关门', () => {
    for (const e of travelGraph()) expect(gateOpenAt(e, 0)).toBe(true)
    expect(gateOpenAt(travelGraph()[0], NaN)).toBe(false)
  })

  it('worldRoute 一步可达相邻域、对角四跳，坏域返回 null', () => {
    const adj = worldRoute('beimo', 'tianqiong', 0)
    expect(adj).not.toBeNull()
    expect(adj!.hops).toBe(1)
    expect(adj!.cost).toBeGreaterThan(0)
    const diag = worldRoute('beimo', 'nanjiang', 0)
    expect(diag).not.toBeNull()
    expect(diag!.hops).toBe(4)
    expect(diag!.path[0]).toBe('beimo')
    expect(diag!.path[diag!.path.length - 1]).toBe('nanjiang')
    expect(worldRoute('beimo', 'bogus', 0)).toBeNull()
    const same = worldRoute('zhongzhou', 'zhongzhou', 0)
    expect(same!.hops).toBe(0)
    expect(same!.cost).toBe(0)
  })

  it('九域第 0 轮两两全连通', () => {
    for (const a of PROVINCES) {
      for (const b of PROVINCES) {
        expect(worldRoute(a.id, b.id, 0)).not.toBeNull()
      }
    }
  })
})
