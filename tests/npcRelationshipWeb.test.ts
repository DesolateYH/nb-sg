import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  WEB, edgeOf, webSummary, connectionCount, isConnected, webNodes,
} from '../shared/social/npcRelationshipWeb'

const ids = NPC_PROFILES.map((p) => p.id)

describe('NPC 关系网视图', () => {
  it('关系网节点来自档案，边无自环', () => {
    expect(webNodes()).toEqual(ids)
    expect(WEB.length).toBeGreaterThan(0)
    for (const [a, b, kind] of WEB) {
      expect(ids).toContain(a)
      expect(ids).toContain(b)
      expect(a).not.toBe(b)
      expect(kind.length).toBeGreaterThan(0)
    }
  })

  it('edgeOf 两序同值，未知给 null', () => {
    for (const [a, b, kind] of WEB) expect(edgeOf(a, b)).toBe(kind)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(edgeOf(bad, ids[0])).toBe('')
      expect(connectionCount(bad)).toBe(0)
      expect(webSummary(bad)).toBe('')
      expect(isConnected(bad, ids[0])).toBe(false)
    }
  })

  it('isConnected 只认有边的对，自连为假', () => {
    for (const [a, b] of WEB) {
      expect(isConnected(a, b)).toBe(true)
      expect(isConnected(b, a)).toBe(true)
    }
    expect(isConnected(ids[0], ids[0])).toBe(false)
  })

  it('connectionCount 统计某人的边数', () => {
    for (const id of ids) {
      expect(connectionCount(id)).toBe(WEB.filter((p) => p[0] === id || p[1] === id).length)
    }
  })

  it('webSummary 含连接数', () => {
    expect(webSummary(ids[0])).toContain(String(connectionCount(ids[0])))
    expect(webSummary('nope')).toBe('')
  })
})
