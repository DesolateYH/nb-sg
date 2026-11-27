import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  DISCIPLES, disciplesOf, discipleCount, discipleLine, canTakeDisciple, discipleNames,
} from '../shared/npc/npcDisciple'

describe('NPC 弟子', () => {
  it('每人都有弟子，字段齐全', () => {
    for (const p of NPC_PROFILES) {
      const list = disciplesOf(p.id)
      expect(list.length).toBeGreaterThan(0)
      for (const d of list) {
        expect(d.name.length).toBeGreaterThan(0)
        expect(d.level).toBeGreaterThan(0)
      }
    }
  })

  it('disciplesOf 返回副本', () => {
    const list = disciplesOf('huolang')
    list[0].name = '污染'
    expect(disciplesOf('huolang')[0].name).not.toBe('污染')
  })

  it('未知 NPC / 原型链键守门', () => {
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(disciplesOf(bad)).toEqual([])
      expect(discipleCount(bad)).toBe(0)
      expect(discipleLine(bad)).toBe('')
      expect(canTakeDisciple(bad, 100)).toBe(false)
      expect(discipleNames(bad)).toEqual([])
    }
  })

  it('discipleCount 与名录一致，discipleNames 列名字', () => {
    for (const p of NPC_PROFILES) {
      expect(discipleCount(p.id)).toBe(DISCIPLES[p.id].length)
      expect(discipleNames(p.id)).toContain(DISCIPLES[p.id][0].name)
    }
  })

  it('canTakeDisciple 需等级够', () => {
    const p = NPC_PROFILES[0].id
    expect(canTakeDisciple(p, 100)).toBe(true)
    expect(canTakeDisciple(p, 1)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(canTakeDisciple(p, bad)).toBe(false)
    }
  })

  it('discipleLine 含弟子名', () => {
    expect(discipleLine('huolang')).toContain(DISCIPLES.huolang[0].name)
  })
})
