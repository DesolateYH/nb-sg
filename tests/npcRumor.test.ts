import { describe, it, expect } from 'vitest'
import { rumorOf, rumorChain, nextRumor, RUMOR_NPCS } from '../shared/world/npcRumor'

describe('npcRumor — NPC 传闻链', () => {
  it('三名 NPC 各有三段递进的传闻', () => {
    expect(RUMOR_NPCS.slice().sort()).toEqual(['huolang', 'tiejiang', 'xuanshangpai'])
    for (const id of RUMOR_NPCS) {
      const chain = rumorChain(id)
      expect(chain.length).toBe(3)
      expect(chain.every((l) => l.length > 0)).toBe(true)
      expect(new Set(chain).size).toBe(3)
    }
  })

  it('rumorOf 按序取，越界返回空串', () => {
    expect(rumorOf('huolang', 0)).toBe(rumorChain('huolang')[0])
    expect(rumorOf('huolang', -1)).toBe('')
    expect(rumorOf('huolang', 3)).toBe('')
    expect(rumorOf('huolang', 1.5)).toBe('')
    expect(rumorOf('huolang', NaN)).toBe('')
  })

  it('nextRumor 给出未听过的下一段，听全返回空串', () => {
    expect(nextRumor('huolang', 0)).toBe(rumorChain('huolang')[0])
    expect(nextRumor('huolang', 1)).toBe(rumorChain('huolang')[1])
    expect(nextRumor('huolang', 3)).toBe('')
    expect(nextRumor('huolang', 99)).toBe('')
  })

  it('未知 id / 原型键 / 非数组故事防护', () => {
    expect(rumorOf('nope', 0)).toBe('')
    expect(rumorOf('toString', 0)).toBe('')
    expect(rumorChain('nope')).toEqual([])
    expect(nextRumor('toString', 0)).toBe('')
  })
})
