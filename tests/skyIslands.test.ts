import { describe, it, expect } from 'vitest'
import {
  SKY_ISLANDS, SKY_BRIDGES, ALTITUDE_BANDS,
  isSkyIslandId, skyIslandOf, altitudeBand, skyIslandsInBand,
  skyBridgesFrom, skyBridgeBetween, skyRoute,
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
})
