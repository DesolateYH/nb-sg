import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  ORIGINS, npcsFrom, originCount, originLine, isOrigin, originNpcIds,
} from '../shared/npc/npcOrigin'

describe('NPC 籍贯分布', () => {
  it('籍贯名录来自身份档案，去重且非空', () => {
    expect(ORIGINS.length).toBeGreaterThan(0)
    expect(new Set(ORIGINS).size).toBe(ORIGINS.length)
    for (const p of NPC_PROFILES) expect(ORIGINS).toContain(p.origin)
  })

  it('npcsFrom 列出某籍贯的 NPC id（副本）', () => {
    const origin = ORIGINS[0]
    const ids = npcsFrom(origin)
    expect(ids.length).toBeGreaterThan(0)
    for (const id of ids) expect(NPC_PROFILES.find((p) => p.id === id)!.origin).toBe(origin)
    ids.push('污染')
    expect(npcsFrom(origin)).not.toContain('污染')
  })

  it('未知籍贯 / 原型链键 / 非字符串给空数组', () => {
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(npcsFrom(bad)).toEqual([])
      expect(originNpcIds(bad)).toEqual([])
    }
  })

  it('originCount 统计该籍贯的 NPC 数', () => {
    for (const o of ORIGINS) expect(originCount(o)).toBe(npcsFrom(o).length)
    expect(originCount('nope')).toBe(0)
  })

  it('isOrigin 只认真实存在的籍贯', () => {
    expect(isOrigin(ORIGINS[0])).toBe(true)
    expect(isOrigin('toString')).toBe(false)
    expect(isOrigin(42)).toBe(false)
  })

  it('originLine 含籍贯名与人数，未知给空串', () => {
    const line = originLine(ORIGINS[0])
    expect(line).toContain(ORIGINS[0])
    expect(originLine('nope')).toBe('')
  })
})
