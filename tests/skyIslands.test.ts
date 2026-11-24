import { describe, it, expect } from 'vitest'
import { gateOf, gateBetween, GATE_NODE_NAMES, type Gate, type GateId } from '../shared/world/gateNetwork'
import { nearestTown } from '../shared/world/towns'
import { regionAt, type RegionId } from '../shared/world/regions'
import {
  SKY_ISLANDS, SKY_BRIDGES, ALTITUDE_BANDS,
  isSkyIslandId, skyIslandOf, altitudeBand, skyIslandsInBand,
  skyBridgesFrom, skyBridgeBetween, skyRoute,
  UPDRAFTS, updraftFor, liftedAltitude, skyIslandCenter, skyIslandAt,
  skyIslandContext, skyBridgeGate,
  skyIslandLabel, skyRouteText, skyLegendRows, skyBridgeText,
  type SkyIslandId,
} from '../shared/world/skyIslands'

describe('九域浮空岛 skyIslands', () => {
  const ids: SkyIslandId[] = SKY_ISLANDS.map((i) => i.id)

  it('九座浮岛一一对应九域：数据完整、坐标/海拔/风强有限且为正', () => {
    expect(SKY_ISLANDS).toHaveLength(9)
    const provinces = new Set<string>()
    for (const i of SKY_ISLANDS) {
      expect(isSkyIslandId(i.id), i.id).toBe(true)
      expect(provinces.has(i.province), i.id).toBe(false)
      provinces.add(i.province)
      expect(i.altitude).toBeGreaterThan(0)
      expect(i.radius).toBeGreaterThan(0)
      expect(Number.isFinite(i.wind)).toBe(true)
      expect(i.wind).toBeGreaterThanOrEqual(0)
      expect(i.col).toBeGreaterThanOrEqual(0)
      expect(i.col).toBeLessThanOrEqual(2)
      expect(i.row).toBeGreaterThanOrEqual(0)
      expect(i.row).toBeLessThanOrEqual(2)
    }
    expect(provinces.size).toBe(9)
  })

  it('skyIslandOf / isSkyIslandId 收窄不受信任的 id', () => {
    expect(skyIslandOf('si-zhongzhou')?.name).toBe('中州浮台')
    expect(skyIslandOf('si-nope')).toBeNull()
    expect(skyIslandOf('toString')).toBeNull()
    expect(skyIslandOf(42 as unknown as string)).toBeNull()
    expect(isSkyIslandId('si-beimo')).toBe(true)
    expect(isSkyIslandId('nope')).toBe(false)
  })

  it('高度带覆盖 0 以上全部海拔，边界归入更高一带，坏输入无带', () => {
    expect(ALTITUDE_BANDS).toHaveLength(4)
    expect(altitudeBand(0)?.id).toBe('low')
    expect(altitudeBand(800)?.id).toBe('cloud')
    expect(altitudeBand(1600)?.id).toBe('high')
    expect(altitudeBand(2400)?.id).toBe('storm')
    expect(altitudeBand(1e308)?.id).toBe('storm')
    expect(altitudeBand(-1)).toBeNull()
    expect(altitudeBand(NaN)).toBeNull()
    expect(altitudeBand(Infinity)).toBeNull()
    expect(skyIslandsInBand('cloud')).toHaveLength(3)
    expect(skyIslandsInBand('nope')).toEqual([])
  })

  it('天桥是双向的，相邻浮岛之间唯一，坏 id 不给假桥', () => {
    expect(SKY_BRIDGES.length).toBeGreaterThanOrEqual(9)
    const seen = new Set<string>()
    for (const b of SKY_BRIDGES) {
      expect(ids).toContain(b.from)
      expect(ids).toContain(b.to)
      expect(b.from).not.toBe(b.to)
      expect(b.cost).toBeGreaterThan(0)
      expect(Number.isFinite(b.length)).toBe(true)
      const key = [b.from, b.to].sort().join('|')
      expect(seen.has(key), key).toBe(false)
      seen.add(key)
      expect(skyBridgeBetween(b.from, b.to)?.id).toBe(b.id)
      expect(skyBridgeBetween(b.to, b.from)?.id).toBe(b.id)
    }
    expect(skyBridgeBetween('si-beimo', 'si-nanjiang')).toBeNull()
    expect(skyBridgeBetween('nope', 'si-beimo')).toBeNull()
    expect(skyBridgesFrom('nope')).toEqual([])
    expect(skyBridgesFrom('si-zhongzhou')).toHaveLength(4)
  })

  it('天桥最短路：相邻岛直连，cost 就是那座桥的消耗', () => {
    const route = skyRoute('si-zhongzhou', 'si-tianqiong')!
    expect(route.bridges).toEqual(['b-zhongzhou-tianqiong'])
    expect(route.islands).toEqual(['si-zhongzhou', 'si-tianqiong'])
    expect(route.cost).toBe(20)
    expect(route.hops).toBe(1)
  })

  it('跨岛最短路按总消耗取全局最优，不是逐段贪心', () => {
    // beimo→tianqiong(30)→zhongzhou(20)→youxu(28)→nanjiang(27) = 105
    // 经 donghai 是 110，经 xichui/huoshan 是 113 —— 最优唯一。
    const route = skyRoute('si-beimo', 'si-nanjiang')!
    expect(route.bridges).toEqual([
      'b-tianqiong-beimo', 'b-zhongzhou-tianqiong',
      'b-zhongzhou-youxu', 'b-youxu-nanjiang',
    ])
    expect(route.cost).toBe(105)
    expect(route.hops).toBe(4)
  })

  it('任意两岛可达；同岛零跳；坏 id 返回 null，绝不产半截路线', () => {
    expect(skyRoute('si-zhongzhou', 'si-zhongzhou')).toEqual({
      islands: ['si-zhongzhou'], bridges: [], cost: 0, hops: 0,
    })
    for (const from of ids) {
      for (const to of ids) {
        const r = skyRoute(from, to)
        expect(r, `${from}->${to}`).not.toBeNull()
        expect(r!.islands[0]).toBe(from)
        expect(r!.islands[r!.islands.length - 1]).toBe(to)
        expect(r!.bridges).toHaveLength(r!.hops)
      }
    }
    expect(skyRoute('nope', 'si-zhongzhou')).toBeNull()
    expect(skyRoute('si-beimo', 'nope')).toBeNull()
  })

  it('确定性：同一对岛两次算路逐字相等', () => {
    for (const from of ids) for (const to of ids) {
      expect(skyRoute(from, to)).toEqual(skyRoute(from, to))
    }
  })

  it('边界：气流只认真岛与非负有限海拔，坏 id/坏高度不给假气流', () => {
    expect(UPDRAFTS).toHaveLength(9)
    for (const u of UPDRAFTS) {
      expect(ids).toContain(u.island)
      expect(u.fromAlt).toBeLessThan(u.toAlt)
      expect(u.toAlt).toBe(skyIslandOf(u.island)!.altitude)
      expect(Number.isFinite(u.dx) && Number.isFinite(u.dy)).toBe(true)
    }
    expect(updraftFor('si-zhongzhou', 1000)?.island).toBe('si-zhongzhou')
    expect(updraftFor('nope', 1000)).toBeNull()
    expect(updraftFor('si-zhongzhou', NaN)).toBeNull()
    expect(updraftFor('si-zhongzhou', -1)).toBeNull()
    expect(updraftFor('si-zhongzhou', Infinity)).toBeNull()
  })

  it('边界：乘气流把海拔抬到岛面，坏输入安全回退 0 或原值，不产 NaN', () => {
    expect(liftedAltitude('si-zhongzhou', 1000)).toBe(1200)
    expect(liftedAltitude('si-beimo', 2300)).toBe(2600)
    expect(liftedAltitude('nope', 1000)).toBe(0)
    expect(liftedAltitude('si-zhongzhou', NaN)).toBe(0)
    expect(liftedAltitude('si-zhongzhou', -1)).toBe(0)
    expect(liftedAltitude('si-zhongzhou', 1e308)).toBe(1e308)
  })

  it('边界：按世界坐标找岛只认有限坐标与岛面半径，域外/远处不给假岛', () => {
    const center = skyIslandCenter('si-zhongzhou')!
    expect(skyIslandAt(center.x, center.y)?.id).toBe('si-zhongzhou')
    expect(skyIslandAt(center.x + 200, center.y - 200)?.id).toBe('si-zhongzhou')
    expect(skyIslandAt(center.x + 5000, center.y)).toBeNull()
    expect(skyIslandAt(NaN, center.y)).toBeNull()
    expect(skyIslandAt(center.x, Infinity)).toBeNull()
    expect(skyIslandAt(1e308, 1e308)).toBeNull()
    expect(skyIslandCenter('nope')).toBeNull()
  })

  it('边界：带海拔查询时高度差过大不算站上岛面', () => {
    const center = skyIslandCenter('si-zhongzhou')!
    expect(skyIslandAt(center.x, center.y, 1200)?.id).toBe('si-zhongzhou')
    expect(skyIslandAt(center.x, center.y, 1300)?.id).toBe('si-zhongzhou')
    expect(skyIslandAt(center.x, center.y, 9999)).toBeNull()
    expect(skyIslandAt(center.x, center.y, NaN)).toBeNull()
  })

  it('集成：浮岛上下文复用既有 gateNetwork / TOWNS / regionAt，不另造域表', () => {
    const ctx = skyIslandContext('si-zhongzhou')!
    expect(ctx.island).toBe('si-zhongzhou')
    expect(ctx.provinceName).toBe('中州')
    expect(ctx.anchor).toEqual({ x: 4800, y: 4800 })
    expect(ctx.townId).toBe('cun')
    expect(ctx.band).toBe(regionAt(4800, 4800)?.id)
    expect(gateOf(ctx.gate!)?.from === 'zhongzhou' || gateOf(ctx.gate!)?.to === 'zhongzhou').toBe(true)
    for (const i of SKY_ISLANDS) {
      const c = skyIslandContext(i.id)!
      expect(c.provinceName, i.id).toBe(GATE_NODE_NAMES[i.province])
      expect(c.anchor, i.id).toEqual(skyIslandCenter(i.id))
      expect(gateOf(c.gate!), i.id).not.toBeNull()
    }
    expect(skyIslandContext('nope')).toBeNull()
  })

  it('集成：天桥两端的域若相邻，复用 gateNetwork 的真关隘', () => {
    expect(skyBridgeGate('b-zhongzhou-tianqiong')?.id).toBe('g-tianqiong-zhongzhou')
    expect(skyBridgeGate('b-beimo-xichui')?.id).toBe('g-beimo-xichui')
    expect(skyBridgeGate('nope')).toBeNull()
    for (const b of SKY_BRIDGES) {
      const g = skyBridgeGate(b.id)
      expect(g, b.id).not.toBeNull()
      const pa = skyIslandOf(b.from)!.province
      const pb = skyIslandOf(b.to)!.province
      expect([g!.from, g!.to].sort()).toEqual([pa, pb].sort())
    }
  })

  it('派生：浮岛标签与路线文案逐岛列名并带体力，不是只说「有路」', () => {
    expect(skyIslandLabel('si-zhongzhou')).toBe('中州浮台 · 云海 · 1200米')
    expect(skyIslandLabel('nope')).toBe('')
    const route = skyRoute('si-beimo', 'si-nanjiang')!
    expect(skyRouteText(route)).toBe('北漠冰屿 → 天穹白玉京 → 中州浮台 → 幽墟玄台 → 南疆翠屿 · 105 体力 · 4 桥')
    expect(skyRouteText(skyRoute('si-beimo', 'si-beimo'))).toBe('已在北漠冰屿')
    expect(skyRouteText(null)).toBe('无路可走')
  })

  it('派生：图例行覆盖九岛，展示名/高度带/风强都取自既有数据', () => {
    const rows = skyLegendRows()
    expect(rows).toHaveLength(9)
    expect(rows).toEqual(skyLegendRows())
    const z = rows.find((r) => r.id === 'si-zhongzhou')!
    expect(z.name).toBe('中州浮台')
    expect(z.provinceName).toBe('中州')
    expect(z.band).toBe('云海')
    expect(z.text).toContain('1200米')
    expect(z.text).toContain('风1')
    expect(rows.every((r) => r.band !== '' && r.text.includes('米'))).toBe(true)
  })

  it('派生：天桥文案两端都是真岛名并带体力/长度', () => {
    expect(skyBridgeText('b-zhongzhou-tianqiong')).toBe('中州浮台 → 天穹白玉京 · 20 体力 · 2400 步')
    expect(skyBridgeText('nope')).toBe('')
  })
})
