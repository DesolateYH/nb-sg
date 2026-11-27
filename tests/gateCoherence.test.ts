import { describe, it, expect } from 'vitest'
import {
  edgeKey, gateCoherence, coherenceOf, gateCoherenceRows, gateCoherenceText,
  auditGateCoherence,
} from '../shared/world/gateCoherence'
import { GATES, gateBetween, gateOf, type Gate } from '../shared/world/gateNetwork'
import { travelGraph, gateId, gateOpenAt, type TravelEdge } from '../shared/world/worldTravel'
import { provinceNeighbors } from '../shared/world/provinces'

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

describe('gateCoherence R2 边界/极值/守门', () => {
  it('坏 tick（NaN/±Infinity/非数字）收窄为 0，报告与 tick=0 逐字相同', () => {
    const base = gateCoherence(0)
    for (const t of [NaN, Infinity, -Infinity, '10' as unknown as number, null as unknown as number]) {
      const r = gateCoherence(t)
      expect(r.tick, String(t)).toBe(0)
      expect(r, String(t)).toEqual(base)
    }
  })

  it('缺边分别标出只在关隘图 / 只在旅行图，缺侧字段全为 null 且不参与分歧计数', () => {
    const gates = GATES.filter((g) => g.id !== 'g-beimo-xichui')
    const edges = travelGraph().filter((e) => e.id !== gateId('huoshan', 'youxu'))
    const r = gateCoherence(0, gates, edges)
    expect(r.pairs).toHaveLength(12)
    expect(r.matched).toBe(10)
    expect(r.gateOnly).toBe(1)
    expect(r.travelOnly).toBe(1)

    // g-beimo-xichui 从关隘图移除 → 只剩旅行图那条边
    const tOnly = r.pairs.find((p) => p.key === 'beimo|xichui')!
    expect(tOnly.both).toBe(false)
    expect(tOnly.gateId).toBeNull()
    expect(tOnly.travelId).toBe('gate-beimo-xichui')
    expect(tOnly.toll).toBeNull()
    expect(tOnly.gateOpen).toBeNull()
    expect(tOnly.openDiff).toBeNull()

    // huoshan|youxu 从旅行图移除 → 只剩关隘图那条边
    const gOnly = r.pairs.find((p) => p.key === 'huoshan|youxu')!
    expect(gOnly.both).toBe(false)
    expect(gOnly.gateId).toBe('g-huoshan-youxu')
    expect(gOnly.travelId).toBeNull()
    expect(gOnly.fee).toBeNull()
    expect(gOnly.priceDelta).toBeNull()
    expect(gOnly.travelOpen).toBeNull()
    expect(gOnly.openDiff).toBeNull()
    expect(r.priceDivergences).toBeLessThan(9)
  })

  it('脏输入（null/标量/原型键/同端点/非有限价费）整条跳过或留 null，不抛错不产 NaN', () => {
    const bad = [
      { ...GATES[0], from: 'toString' as never, to: 'beimo' as never },
      { ...GATES[0], from: 'beimo' as never, to: 'beimo' as never },
      { ...GATES[0], toll: NaN },
      { ...GATES[1], openAt: Infinity },
      null, 42, 'x',
    ] as unknown as Gate[]
    const edges = [
      null, 42, 'x',
      { a: 'constructor', b: 'beimo', id: 'bad', fee: 30, offset: 1 },
      { a: 'beimo', b: 'beimo', id: 'bad2', fee: 30, offset: 1 },
      { ...travelGraph()[0], fee: NaN },
    ] as never
    const r = gateCoherence(0, bad, edges)
    expect(() => gateCoherence(0, bad, edges)).not.toThrow()
    expect(r.pairs).toHaveLength(2)

    const a = r.pairs.find((p) => p.key === 'beimo|tianqiong')!
    expect(a.toll).toBeNull()
    expect(a.fee).toBeNull()
    expect(a.priceDelta).toBeNull()
    expect(a.gateOpenAt).toBe(0)
    expect(a.gateOpen).toBe(true)
    const b = r.pairs.find((p) => p.key === 'donglai|tianqiong')!
    expect(b.toll).toBe(45)
    expect(b.gateOpenAt).toBeNull()
    expect(b.gateOpen).toBeNull()

    expect(r.priceDivergences).toBe(0)
    expect(r.openDivergences).toBe(0)
    for (const p of r.pairs) {
      expect(Number.isFinite(p.priceDelta ?? 0)).toBe(true)
      expect(typeof p.both).toBe('boolean')
    }
  })

  it('两张表传 null / 标量时按空表处理，得到空报告而不是 TypeError', () => {
    for (const bad of [null, 42, 'x'] as never[]) {
      const r = gateCoherence(0, bad, bad)
      expect(r.pairs).toEqual([])
      expect(r.matched).toBe(0)
      expect(r.priceDivergences).toBe(0)
    }
  })
})

describe('gateCoherence R3 与既有数据集成', () => {
  it('报告的键集合与两张真表逐边一致，端点互为九域四邻，id 取 gateBetween/gateId', () => {
    const r = gateCoherence(0)
    const gateKeys = new Set(GATES.map((g) => [g.from, g.to].sort().join('|')))
    const travelKeys = new Set(travelGraph().map((e) => [e.a, e.b].sort().join('|')))
    expect(new Set(r.pairs.map((p) => p.key))).toEqual(gateKeys)
    expect(new Set(r.pairs.map((p) => p.key))).toEqual(travelKeys)
    for (const p of r.pairs) {
      expect(gateBetween(p.a, p.b)?.id, p.key).toBe(p.gateId)
      expect(gateOf(p.gateId)?.name, p.key).toBe(p.gateName)
      expect(gateId(p.a, p.b), p.key).toBe(p.travelId)
      const neighbors = provinceNeighbors(p.a)!
      expect([neighbors.north, neighbors.south, neighbors.west, neighbors.east], p.key)
        .toContain(p.b)
    }
  })

  it('每条边的价费与开放差都逐字等于两张真表现算的值（多 tick）', () => {
    const gates = new Map<string, Gate>(GATES.map((g) => [g.id, g]))
    const edges = new Map<string, TravelEdge>(travelGraph().map((e) => [e.id, e]))
    for (const tick of [0, 20, 100, 6000, 12000]) {
      const r = gateCoherence(tick)
      for (const p of r.pairs) {
        const g = gates.get(p.gateId!)!
        const e = edges.get(p.travelId!)!
        expect(p.priceDelta, `${p.key}@${tick}`).toBe(e.fee - g.toll)
        expect(p.gateOpen, `${p.key}@${tick}`).toBe(tick >= g.openAt)
        expect(p.travelOpen, `${p.key}@${tick}`).toBe(gateOpenAt(e, tick))
        expect(p.openDiff, `${p.key}@${tick}`).toBe(p.gateOpen !== p.travelOpen)
      }
      expect(r.priceDivergences).toBe(9)
      expect(r.openDivergences).toBe(r.pairs.filter((p) => p.openDiff).length)
    }
    expect(gateCoherence(0).openDivergences).toBe(2)
    expect(gateCoherence(100).openDivergences).toBe(0)
  })

  it('coherenceOf 按无向键从真表取一行：交换同义、坏端点/不相邻返回 null、tick 透传', () => {
    const row = coherenceOf('donghai', 'zhongzhou', 0)
    expect(row).toEqual(gateCoherence(0).pairs.find((p) => p.key === 'donghai|zhongzhou'))
    expect(coherenceOf('zhongzhou', 'donghai', 0)).toEqual(row)
    expect(coherenceOf('beimo', 'nanjiang')).toBeNull()
    expect(coherenceOf('toString', 'beimo')).toBeNull()
    expect(coherenceOf('zhongzhou', 'zhongzhou')).toBeNull()
    expect(coherenceOf('tianqiong', 'zhongzhou', 0)!.gateOpen).toBe(false)
    expect(coherenceOf('tianqiong', 'zhongzhou', 100)!.gateOpen).toBe(true)
  })

  it('只报告不对齐：反复生成报告后两张真表逐字不变，冻结状态不变', () => {
    const snapshotG = JSON.stringify(GATES)
    const snapshotE = JSON.stringify(travelGraph())
    const frozenG = Object.isFrozen(GATES) && GATES.every((g) => Object.isFrozen(g))
    for (const tick of [0, 20, 100]) {
      gateCoherence(tick)
      coherenceOf('tianqiong', 'zhongzhou', tick)
    }
    expect(JSON.stringify(GATES)).toBe(snapshotG)
    expect(JSON.stringify(travelGraph())).toBe(snapshotE)
    expect(Object.isFrozen(GATES) && GATES.every((g) => Object.isFrozen(g))).toBe(frozenG)
    expect(gateCoherence(0)).toEqual(gateCoherence(0))
  })
})

describe('gateCoherence R4 派生 / 呈现 / 文案', () => {
  it('逐边可读性行：域名用真表展示名，价费与开放分歧都落到同一行', () => {
    const rows = gateCoherenceRows(gateCoherence(0))
    expect(rows).toHaveLength(12)
    expect(rows).toEqual(gateCoherenceRows(gateCoherence(0)))
    expect(rows[0].title).toContain('↔')
    expect(rows.every((r) => r.title.length > 2)).toBe(true)

    const tian = rows.find((r) => r.key === 'tianqiong|zhongzhou')!
    expect(tian.title).toBe('天穹 ↔ 中州')
    expect(tian.priceText).toBe('关隘 30 / 旅行 50 五铢 · 差 +20')
    expect(tian.openText).toBe('关隘关 · 旅行开（分歧）')
    expect(tian.tone).toBe('both')
    expect(tian.divergent).toBe(true)

    const same = rows.find((r) => r.key === 'xichui|zhongzhou')!
    expect(same.priceText).toBe('价费一致 30 五铢')
    expect(same.openText).toBe('关隘开 · 旅行开')
    expect(same.tone).toBe('same')
    expect(same.divergent).toBe(false)
    expect(rows.filter((r) => r.divergent)).toHaveLength(9)
  })

  it('缺边与坏输入的行文案只说已有的一侧，不编造数值', () => {
    const r = gateCoherence(0, GATES.filter((g) => g.id !== 'g-beimo-xichui'), travelGraph())
    const row = gateCoherenceRows(r).find((x) => x.key === 'beimo|xichui')!
    expect(row.priceText).toBe('仅旅行图有价 50 五铢')
    expect(row.openText).toBe('仅旅行图判定开')
    expect(row.tone).toBe('same')
    expect(row.divergent).toBe(false)
    expect(gateCoherenceRows(null)).toEqual([])
    expect(gateCoherenceRows(undefined)).toEqual([])
    expect(gateCoherenceRows({} as never)).toEqual([])
  })

  it('一句话摘要给出同源/价费分歧/开放分歧计数，随 tick 与报告变化', () => {
    const r0 = gateCoherence(0)
    const text = gateCoherenceText(r0)
    expect(text).toBe('关隘一致性：同源 12 对 · 价费分歧 9 对 · 开放分歧 2 对')
    expect(gateCoherenceText(r0)).toBe(text)
    expect(gateCoherenceText(gateCoherence(100))).toBe(
      '关隘一致性：同源 12 对 · 价费分歧 9 对 · 开放分歧 0 对',
    )
    expect(gateCoherenceText(null)).toBe('关隘一致性：无报告')
    expect(gateCoherenceText(undefined)).toBe('关隘一致性：无报告')
  })
})

describe('gateCoherence R5 不变量审计', () => {
  it('真数据审计干净：12 对同源、9 对价费分歧、2 对开放分歧，确定且不改表', () => {
    const a = auditGateCoherence()
    expect(a.ok).toBe(true)
    expect(a.problems).toEqual([])
    expect(a.tick).toBe(0)
    expect(a.pairs).toBe(12)
    expect(a.matched).toBe(12)
    expect(a.gateOnly).toBe(0)
    expect(a.travelOnly).toBe(0)
    expect(a.priceDivergences).toBe(9)
    expect(a.openDivergences).toBe(2)
    expect(a.divergentRows).toBe(9)
    expect(a.deterministic).toBe(true)
    expect(a.readOnly).toBe(true)
    expect(auditGateCoherence()).toEqual(a)
  })

  it('单边边在报告里点名具体键与缺失的一侧，ok 变 false', () => {
    const a = auditGateCoherence(0,
      GATES.filter((g) => g.id !== 'g-beimo-xichui'),
      travelGraph().filter((e) => e.id !== gateId('huoshan', 'youxu')))
    expect(a.ok).toBe(false)
    expect(a.matched).toBe(10)
    expect(a.gateOnly).toBe(1)
    expect(a.travelOnly).toBe(1)
    expect(a.problems).toContain('单边 beimo|xichui：仅旅行图')
    expect(a.problems).toContain('单边 huoshan|youxu：仅关隘图')
  })

  it('价费/开放不可比的边被点名，坏 tick 不污染审计', () => {
    const badGates = [
      { ...GATES[0], toll: NaN },
      { ...GATES[1], openAt: Infinity },
      ...GATES.slice(2),
    ] as Gate[]
    const a = auditGateCoherence(NaN, badGates, travelGraph())
    expect(a.tick).toBe(0)
    expect(a.ok).toBe(false)
    expect(a.problems).toContain('价费不可比 beimo|tianqiong')
    expect(a.problems).toContain('开放不可比 donglai|tianqiong')
    expect(a.readOnly).toBe(true)
  })

  it('空表与脏表给明确失败而不是伪干净，文案缺陷也能被抓出', () => {
    const empty = auditGateCoherence(0, null as never, null as never)
    expect(empty.ok).toBe(false)
    expect(empty.problems).toContain('空报告')
    const scalar = auditGateCoherence(0, 42 as never, 42 as never)
    expect(scalar.ok).toBe(false)
    expect(scalar.problems).toContain('空报告')
    for (const tick of [0, 20, 100, 6000]) {
      const a = auditGateCoherence(tick)
      expect(a.ok, String(tick)).toBe(true)
      const r = gateCoherence(tick)
      const divergent = r.pairs.filter(
        (p) => (p.priceDelta !== null && p.priceDelta !== 0) || p.openDiff === true,
      ).length
      expect(a.divergentRows, String(tick)).toBe(divergent)
      expect(a.openDivergences, String(tick)).toBe(r.openDivergences)
    }
  })
})
