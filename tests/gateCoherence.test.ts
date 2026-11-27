import { describe, it, expect } from 'vitest'
import { edgeKey, gateCoherence } from '../shared/world/gateCoherence'
import { GATES, type Gate } from '../shared/world/gateNetwork'
import { travelGraph, gateId } from '../shared/world/worldTravel'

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
