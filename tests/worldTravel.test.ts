import { describe, it, expect } from 'vitest'
import { stationDistance, travelEdges } from '../shared/world/travel'
import { WAYSTATIONS, waystationOf } from '../shared/waystation'
import { PROVINCES } from '../shared/world/provinces'
import {
  TICKS_PER_GATE_CYCLE,
  GATE_PERIOD,
  gateId,
  travelGraph,
  gateOpenAt,
  worldRoute,
  routeGateIds,
  worldRouteWithFallback,
  gateCenter,
  gateClockText,
  travelLegs,
  travelQuote,
  travelRouteRows,
  travelRouteText,
  travelGateLegendRows,
  worldTravelAudit,
} from '../shared/world/worldTravel'

describe('stationDistance 守门', () => {
  it('两座真驿站的距离为正且有限，自己到自己为 0', () => {
    const a = waystationOf('cun')!
    const b = waystationOf('guji3')!
    expect(stationDistance(a, b)).toBeGreaterThan(0)
    expect(Number.isFinite(stationDistance(a, b))).toBe(true)
    expect(stationDistance(a, a)).toBe(0)
  })

  it('坏输入回退 0，不产 NaN', () => {
    expect(stationDistance(null as never, null as never)).toBe(0)
    expect(stationDistance({ ...waystationOf('cun')!, x: NaN }, waystationOf('guji3')!)).toBe(0)
  })
})

describe('travelEdges 驿站路网（最小生成树）', () => {
  const edges = travelEdges()

  it('恰好 n-1 条边，是一棵树', () => {
    expect(edges).toHaveLength(WAYSTATIONS.length - 1)
  })

  it('每条边两端都是真驿站、不自环、不重复', () => {
    const ids = new Set(WAYSTATIONS.map((w) => w.id))
    const seen = new Set<string>()
    for (const e of edges) {
      expect(ids.has(e.a)).toBe(true)
      expect(ids.has(e.b)).toBe(true)
      expect(e.a).not.toBe(e.b)
      const key = [e.a, e.b].sort().join('|')
      expect(seen.has(key)).toBe(false)
      seen.add(key)
    }
  })

  it('每条边长度有限且为正', () => {
    for (const e of edges) {
      expect(Number.isFinite(e.dist)).toBe(true)
      expect(e.dist).toBeGreaterThan(0)
    }
  })

  it('整张图连通：从中心村能到每一座驿站', () => {
    const adj = new Map<string, string[]>()
    for (const e of edges) {
      if (!adj.has(e.a)) adj.set(e.a, [])
      if (!adj.has(e.b)) adj.set(e.b, [])
      adj.get(e.a)!.push(e.b)
      adj.get(e.b)!.push(e.a)
    }
    const seen = new Set<string>(['cun'])
    const q = ['cun']
    for (let h = 0; h < q.length; h++) {
      for (const n of adj.get(q[h]) ?? []) {
        if (seen.has(n)) continue
        seen.add(n)
        q.push(n)
      }
    }
    for (const w of WAYSTATIONS) expect(seen.has(w.id)).toBe(true)
  })

  it('确定性：两次调用逐字相等', () => {
    expect(travelEdges()).toEqual(edges)
  })
})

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

describe('worldTravel R2 边界/关隘关闭回退', () => {
  it('routeGateIds 逐跳列出关隘 id，起终点相同为空', () => {
    expect(routeGateIds(worldRoute('beimo', 'tianqiong', 0)))
      .toEqual(['gate-beimo-tianqiong'])
    expect(routeGateIds(worldRoute('beimo', 'beimo', 0))).toEqual([])
    expect(routeGateIds(null)).toEqual([])
  })

  it('关隘在关闭轮确实关，超安全 tick / 坏 edge 一律关门', () => {
    const e = travelGraph()[0]
    const closedTick = (GATE_PERIOD - e.offset) * TICKS_PER_GATE_CYCLE
    expect(gateOpenAt(e, closedTick)).toBe(false)
    expect(gateOpenAt(e, Number.MAX_SAFE_INTEGER + 1)).toBe(false)
    expect(gateOpenAt(null as never, 0)).toBe(false)
  })

  it('worldRouteWithFallback 当前可走时不等待，坏输入返回 null', () => {
    const r = worldRouteWithFallback('beimo', 'nanjiang', 0)!
    expect(r.waitedCycles).toBe(0)
    expect(r.route.path[0]).toBe('beimo')
    expect(worldRouteWithFallback('beimo', 'bogus', 0)).toBeNull()
    expect(worldRouteWithFallback(NaN as never, 'beimo', 0)).toBeNull()
  })

  it('关隘关闭轮仍能在数轮内找到通路，不直接断连', () => {
    const tick = TICKS_PER_GATE_CYCLE
    const r = worldRouteWithFallback('beimo', 'nanjiang', tick)
    expect(r).not.toBeNull()
    expect(r!.waitedCycles).toBeGreaterThanOrEqual(0)
    expect(r!.waitedCycles).toBeLessThan(GATE_PERIOD)
  })
})

describe('worldTravel R3 与既有数据集成', () => {
  const edge = travelGraph().find((e) => e.id === 'gate-beimo-tianqiong')!

  it('gateCenter 取两域中心的中点，坏 edge 返回 null', () => {
    const c = gateCenter(edge)
    expect(c).not.toBeNull()
    expect(c!.x).toBeCloseTo((4800 + 14400) / 2)
    expect(c!.y).toBeCloseTo(4800)
    expect(gateCenter(null as never)).toBeNull()
  })

  it('gateClockText 复用既有 clockAtPosition，给本地钟点与相位', () => {
    const t = gateClockText(edge, 0)
    expect(t).toMatch(/\d\d:\d\d/)
    expect(t).toContain('夜')
    expect(gateClockText(null as never, 0)).toBe('')
  })

  it('travelLegs 逐跳给出关隘/费用/距离/秒数', () => {
    const legs = travelLegs(worldRoute('beimo', 'nanjiang', 0))
    expect(legs).toHaveLength(4)
    expect(legs[0].gateId).toBe('gate-beimo-tianqiong')
    expect(legs.every((l) => l.fee > 0 && l.dist > 0 && l.seconds > 0)).toBe(true)
  })

  it('travelQuote 汇总费用/秒数，坏输入返回 null', () => {
    const q = travelQuote('beimo', 'nanjiang', 0)!
    expect(q.fee).toBeGreaterThan(0)
    expect(q.seconds).toBeGreaterThan(0)
    expect(q.path[0]).toBe('beimo')
    expect(q.gates).toHaveLength(4)
    expect(travelQuote('beimo', 'bogus', 0)).toBeNull()
  })
})

describe('worldTravel R4 派生/呈现', () => {
  it('travelRouteRows 五行读数与 quote 同源', () => {
    const rows = travelRouteRows(travelQuote('beimo', 'nanjiang', 0))
    expect(rows.map((r) => r.name)).toEqual(['路线', '关隘', '过路费', '耗时', '等待'])
    expect(rows[0].value).toContain('北漠')
    expect(rows[0].value).toContain('南疆')
    expect(rows[1].value).toBe('4 道')
    expect(rows[4].value).toBe('即行')
    expect(travelRouteRows(null)).toEqual([])
  })

  it('travelRouteText 串联五行', () => {
    const text = travelRouteText(travelQuote('beimo', 'nanjiang', 0))
    expect(text).toContain('过路费')
    expect(text).toContain('即行')
  })

  it('travelGateLegendRows 十二行，费用/相位齐全且确定性', () => {
    const rows = travelGateLegendRows()
    expect(rows).toHaveLength(12)
    expect(rows[0].fee).toBeGreaterThan(0)
    expect(rows[0].offset).toBeGreaterThan(0)
    expect(travelGateLegendRows()).toEqual(rows)
  })
})

describe('worldTravel R5 不变量审计', () => {
  it('默认确定性抽查通过全部跨域旅行不变量', () => {
    const a = worldTravelAudit()
    expect(a.ok).toBe(true)
    expect(a.mismatch).toEqual([])
    expect(a.samples).toBeGreaterThan(0)
  })

  it('samples 参数守门：0 / 负数 / 非整数 / 超大数 / 非数字', () => {
    expect(worldTravelAudit(0).samples).toBe(0)
    expect(worldTravelAudit(-3).samples).toBe(0)
    expect(worldTravelAudit(2.5).samples).toBe(0)
    expect(worldTravelAudit(1e9).samples).toBe(1000)
    expect(worldTravelAudit('10' as unknown as number).samples).toBe(0)
    expect(worldTravelAudit(NaN).samples).toBe(0)
  })

  it('确定性：两次默认审计逐字段相同', () => {
    expect(worldTravelAudit()).toEqual(worldTravelAudit())
  })

  it('每次从同一随机种子起步，不被上一次调用带偏', () => {
    const a = worldTravelAudit(40)
    worldTravelAudit(200)
    const b = worldTravelAudit(40)
    expect(a).toEqual(b)
  })
})
