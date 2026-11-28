import { describe, it, expect } from 'vitest'
import { NPCS } from '../shared/npc'
import {
  CATCHPHRASES, catchphraseOf, withCatchphrase, catchphraseCount, isCatchphrase, catchphraseLine,
} from '../shared/npc/npcCatchphrase'

describe('NPC 口头禅', () => {
  it('每名 NPC 都有口头禅名录', () => {
    for (const n of NPCS) {
      const list = CATCHPHRASES[n.id]
      expect(Array.isArray(list)).toBe(true)
      expect(list.length).toBeGreaterThan(0)
    }
  })

  it('catchphraseOf 返回索引处的一句，越界给空串', () => {
    for (const n of NPCS) {
      expect(catchphraseOf(n.id, 0)).toBe(CATCHPHRASES[n.id][0])
      expect(catchphraseOf(n.id, -1)).toBe('')
      expect(catchphraseOf(n.id, 999)).toBe('')
      expect(catchphraseOf(n.id, 1.5)).toBe('')
      expect(catchphraseOf(n.id, NaN)).toBe('')
    }
  })

  it('未知 id / 原型链键 / 非字符串给空串', () => {
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(catchphraseOf(bad, 0)).toBe('')
      expect(withCatchphrase(bad, '你好')).toBe('你好')
      expect(catchphraseCount(bad)).toBe(0)
      expect(isCatchphrase(bad, '你好')).toBe(false)
    }
  })

  it('withCatchphrase 在句尾追加口头禅', () => {
    const line = withCatchphrase('huolang', '今天生意如何')
    expect(line).toContain('今天生意如何')
    expect(line).toContain(catchphraseOf('huolang', 0))
  })

  it('catchphraseCount 与名录长度一致', () => {
    for (const n of NPCS) expect(catchphraseCount(n.id)).toBe(CATCHPHRASES[n.id].length)
  })

  it('isCatchphrase 只认该 NPC 名录里的句子', () => {
    expect(isCatchphrase('huolang', catchphraseOf('huolang', 0))).toBe(true)
    expect(isCatchphrase('huolang', catchphraseOf('tiejiang', 0))).toBe(false)
    expect(isCatchphrase('huolang', 42)).toBe(false)
  })

  it('catchphraseLine 列出全部口头禅', () => {
    expect(catchphraseLine('huolang')).toContain(catchphraseOf('huolang', 0))
    expect(catchphraseLine('nope')).toBe('')
  })
})
