import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { NAMES, courtesyOf, nameLine, nameStyle, hasCourtesy, nameIds } from '../shared/npc/npcNameStyle'

describe('NPC 字号', () => {
  it('每人都有字号表', () => {
    for (const p of NPC_PROFILES) {
      const n = NAMES[p.id]
      expect(n.courtesy.length).toBeGreaterThan(0)
      expect(n.style.length).toBeGreaterThan(0)
    }
  })

  it('courtesyOf 返回副本，未知给 null', () => {
    const n = NAMES.huolang
    const got = courtesyOf('huolang')!
    expect(got).toEqual(n)
    got.courtesy = '污染'
    expect(courtesyOf('huolang')!.courtesy).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(courtesyOf(bad)).toBeNull()
      expect(nameLine(bad)).toBe('')
      expect(nameStyle(bad)).toBe('')
      expect(hasCourtesy(bad)).toBe(false)
    }
  })

  it('nameStyle / hasCourtesy 与字号一致', () => {
    for (const p of NPC_PROFILES) {
      expect(nameStyle(p.id)).toBe(NAMES[p.id].style)
      expect(hasCourtesy(p.id)).toBe(true)
    }
  })

  it('nameIds 列全部 NPC，nameLine 含字号', () => {
    expect(nameIds()).toEqual(NPC_PROFILES.map((p) => p.id))
    expect(nameLine('huolang')).toContain(NAMES.huolang.courtesy)
  })
})
