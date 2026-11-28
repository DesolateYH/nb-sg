import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  NETWORK, relaysOf, canRelay, spreadInfo, networkLine, networkDist,
} from '../shared/jianghu/informantNetwork'

describe('情报网', () => {
  it('网络节点来自 NPC 档案，邻接都是有效 id', () => {
    const ids = NPC_PROFILES.map((p) => p.id)
    for (const id of ids) {
      expect(Object.prototype.hasOwnProperty.call(NETWORK, id)).toBe(true)
      for (const to of NETWORK[id]) expect(ids).toContain(to)
    }
  })

  it('relaysOf 返回邻接副本，未知给空数组', () => {
    const r = relaysOf('huolang')
    expect(r).toEqual(NETWORK.huolang)
    r.push('污染')
    expect(relaysOf('huolang')).not.toContain('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(relaysOf(bad)).toEqual([])
      expect(networkLine(bad)).toBe('')
      expect(networkDist(bad, 'huolang')).toBe(-1)
    }
  })

  it('canRelay 只认真实邻接，自节点为假', () => {
    expect(canRelay('huolang', NETWORK.huolang[0])).toBe(true)
    expect(canRelay('huolang', 'huolang')).toBe(false)
    expect(canRelay('huolang', 'nope')).toBe(false)
  })

  it('networkDist 给出最短跳数，不连通给 -1', () => {
    expect(networkDist('huolang', 'huolang')).toBe(0)
    for (const id of NPC_PROFILES.map((p) => p.id)) {
      expect(networkDist('huolang', id)).toBeGreaterThanOrEqual(0)
    }
  })

  it('spreadInfo 限制在 maxHops 跳内，坏跳数退到 0', () => {
    expect(spreadInfo('huolang', 0)).toEqual(['huolang'])
    expect(spreadInfo('huolang', 1)).toContain(NETWORK.huolang[0])
    for (const bad of [NaN, -1, 1.5, Infinity, 'x'] as any[]) {
      expect(spreadInfo('huolang', bad)).toEqual(['huolang'])
    }
    expect(spreadInfo('nope', 5)).toEqual([])
  })

  it('networkLine 列出邻接节点', () => {
    const line = networkLine('huolang')
    expect(line).toContain(NETWORK.huolang[0])
  })
})
