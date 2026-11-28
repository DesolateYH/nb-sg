import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { DISAPPOINTMENTS, disappointmentOf, disappointmentLine, disappointmentLevel, isDeeplyLetDown, disappointmentIds } from '../shared/social/npcDisappointment'

describe('NPC 失望', () => {
  it('每人都有失望反应', () => {
    for (const p of NPC_PROFILES) {
      const d = disappointmentOf(p.id)!
      expect(d.text.length).toBeGreaterThan(0)
      expect(d.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('disappointmentOf 返回副本，未知给 null', () => {
    const d = disappointmentOf('huolang')!
    d.text = '污染'
    expect(disappointmentOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(disappointmentOf(bad)).toBeNull()
      expect(disappointmentLine(bad)).toBe('')
      expect(disappointmentLevel(bad)).toBe(0)
      expect(isDeeplyLetDown(bad)).toBe(false)
    }
  })

  it('disappointmentIds 覆盖全部', () => {
    expect(disappointmentIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('disappointmentLevel / isDeeplyLetDown 一致', () => {
    for (const p of NPC_PROFILES) expect(disappointmentLevel(p.id)).toBe(disappointmentOf(p.id)!.level)
    const deep = NPC_PROFILES.find((p) => disappointmentLevel(p.id) >= 6)!
    expect(isDeeplyLetDown(deep.id)).toBe(true)
    expect(isDeeplyLetDown('nope')).toBe(false)
  })

  it('disappointmentLine 含反应文字', () => {
    expect(disappointmentLine('huolang')).toContain(disappointmentOf('huolang')!.text)
  })
})
