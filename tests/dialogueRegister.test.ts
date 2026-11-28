import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  REGISTERS, registerOf, selfAddress, addressPlayer, registerLine, isFormal,
} from '../shared/dialogue/dialogueRegister'

describe('对话敬语自称', () => {
  it('每人都有敬语配置，字段齐全', () => {
    for (const p of NPC_PROFILES) {
      const r = registerOf(p.id)!
      expect(r.self.length).toBeGreaterThan(0)
      expect(r.address.length).toBeGreaterThan(0)
      expect(typeof r.formal).toBe('boolean')
    }
  })

  it('selfAddress / addressPlayer 与配置一致', () => {
    for (const p of NPC_PROFILES) {
      expect(selfAddress(p.id)).toBe(registerOf(p.id)!.self)
      expect(addressPlayer(p.id)).toBe(registerOf(p.id)!.address)
    }
  })

  it('未知 NPC / 原型链键守门', () => {
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(registerOf(bad)).toBeNull()
      expect(selfAddress(bad)).toBe('')
      expect(addressPlayer(bad)).toBe('')
      expect(registerLine(bad)).toBe('')
      expect(isFormal(bad)).toBe(false)
    }
  })

  it('isFormal 只认正式口吻', () => {
    for (const p of NPC_PROFILES) expect(isFormal(p.id)).toBe(registerOf(p.id)!.formal)
  })

  it('registerLine 含自称与称呼', () => {
    const line = registerLine('huolang')
    expect(line).toContain(selfAddress('huolang'))
    expect(line).toContain(addressPlayer('huolang'))
  })
})
