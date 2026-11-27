import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  MEMORY, rememberOf, memoryFact, hasMemory, memoryCount, memoryLine,
} from '../shared/dialogue/dialogueMemory'

describe('对话记忆', () => {
  it('每人都有记忆词条', () => {
    for (const p of NPC_PROFILES) {
      expect(MEMORY[p.id].length).toBeGreaterThan(0)
      for (const m of MEMORY[p.id]) {
        expect(m.key.length).toBeGreaterThan(0)
        expect(m.text.length).toBeGreaterThan(0)
      }
    }
  })

  it('memoryFact 按 key 取，未知给空串', () => {
    const m = MEMORY.huolang[0]
    expect(memoryFact('huolang', m.key)).toBe(m.text)
    expect(memoryFact('huolang', 'nope')).toBe('')
  })

  it('未知 NPC / 非字符串 key 守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(rememberOf(bad)).toEqual([])
      expect(memoryFact(bad, 'x')).toBe('')
      expect(hasMemory(bad, 'x')).toBe(false)
      expect(memoryCount(bad)).toBe(0)
      expect(memoryLine(bad)).toBe('')
    }
    expect(memoryFact('huolang', 42)).toBe('')
    expect(hasMemory('huolang', 42)).toBe(false)
  })

  it('rememberOf 返回副本', () => {
    const list = rememberOf('huolang')
    list[0].text = '污染'
    expect(rememberOf('huolang')[0].text).not.toBe('污染')
  })

  it('memoryCount 与名录一致，memoryLine 含词条', () => {
    for (const p of NPC_PROFILES) {
      expect(memoryCount(p.id)).toBe(MEMORY[p.id].length)
      expect(memoryLine(p.id)).toContain(MEMORY[p.id][0].text)
    }
  })

  it('hasMemory 与 memoryFact 一致', () => {
    const m = MEMORY.huolang[0]
    expect(hasMemory('huolang', m.key)).toBe(true)
    expect(hasMemory('huolang', 'nope')).toBe(false)
  })
})
