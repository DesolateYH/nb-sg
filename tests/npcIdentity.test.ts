import { describe, it, expect } from 'vitest'
import { NPCS } from '../shared/npc'
import {
  NPC_PROFILES, profileOf, traitCount, hasTrait, oldestNpc, profileSummary,
} from '../shared/npc/npcIdentity'

describe('NPC 身份档案', () => {
  it('每名村 NPC 都有一份档案，名字从 NPCS 现取', () => {
    expect(NPC_PROFILES.length).toBe(NPCS.length)
    for (const row of NPC_PROFILES) {
      const def = NPCS.find((n) => n.id === row.id)
      expect(def).toBeDefined()
      expect(row.name).toBe(def!.name)
    }
  })

  it('档案字段齐全：门派 / 籍贯 / 性格 / 年龄 / 特质', () => {
    for (const row of NPC_PROFILES) {
      expect(typeof row.sect).toBe('string')
      expect(row.sect.length).toBeGreaterThan(0)
      expect(typeof row.origin).toBe('string')
      expect(row.origin.length).toBeGreaterThan(0)
      expect(typeof row.temperament).toBe('string')
      expect(row.temperament.length).toBeGreaterThan(0)
      expect(Number.isInteger(row.age)).toBe(true)
      expect(row.age).toBeGreaterThan(0)
      expect(Array.isArray(row.traits)).toBe(true)
      expect(row.traits.length).toBeGreaterThan(0)
    }
  })

  it('profileOf 查得到三名 NPC，返回的是副本，改它不污染档案', () => {
    const p = profileOf('huolang')!
    expect(p.id).toBe('huolang')
    p.name = '改过的名字'
    expect(profileOf('huolang')!.name).not.toBe('改过的名字')
  })

  it('未知 id / 原型链键 / 非字符串一律返回 null，不抛错', () => {
    for (const bad of ['nope', '', 'toString', '__proto__', 'constructor', 42, null, undefined] as any[]) {
      expect(profileOf(bad)).toBeNull()
      expect(traitCount(bad)).toBe(0)
      expect(hasTrait(bad, '精明')).toBe(false)
    }
  })

  it('hasTrait 只认档案里真实存在的特质', () => {
    const p = profileOf('tiejiang')!
    expect(hasTrait('tiejiang', p.traits[0])).toBe(true)
    expect(hasTrait('tiejiang', '不存在的特质')).toBe(false)
    expect(hasTrait('tiejiang', 42 as any)).toBe(false)
  })

  it('traitCount 与档案的特质数一致', () => {
    for (const row of NPC_PROFILES) {
      expect(traitCount(row.id)).toBe(row.traits.length)
    }
  })

  it('oldestNpc 取年龄最大的那名', () => {
    const oldest = oldestNpc()
    for (const row of NPC_PROFILES) {
      expect(oldest.age).toBeGreaterThanOrEqual(row.age)
    }
  })

  it('profileSummary 拼出可读的一行，未知 id 给空串', () => {
    const line = profileSummary('huolang')
    expect(line).toContain(profileOf('huolang')!.name)
    expect(line).toContain(profileOf('huolang')!.origin)
    expect(profileSummary('nope')).toBe('')
  })
})
