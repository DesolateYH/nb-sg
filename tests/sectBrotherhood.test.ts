import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import { BROTHERHOOD, brotherhoodOf, brotherhoodLine, brotherhoodLevel, isClose, brotherhoodIds } from '../shared/jianghu/sectBrotherhood'

const sects = SECTS.map((s) => s.id)

describe('门派兄弟', () => {
  it('每派都有兄弟情谊', () => {
    for (const id of sects) {
      const b = brotherhoodOf(id)!
      expect(b.text.length).toBeGreaterThan(0)
      expect(b.level).toBeGreaterThan(0)
    }
  })

  it('brotherhoodOf 返回副本，未知给 null', () => {
    const b = brotherhoodOf(sects[0])!
    b.text = '污染'
    expect(brotherhoodOf(sects[0])!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(brotherhoodOf(bad)).toBeNull()
      expect(brotherhoodLine(bad)).toBe('')
      expect(brotherhoodLevel(bad)).toBe(0)
      expect(isClose(bad)).toBe(false)
    }
  })

  it('brotherhoodIds 覆盖全部', () => {
    expect(brotherhoodIds()).toEqual(sects)
  })

  it('brotherhoodLevel / isClose 一致', () => {
    for (const id of sects) expect(brotherhoodLevel(id)).toBe(brotherhoodOf(id)!.level)
    const close = sects.find((id) => brotherhoodLevel(id) >= 6)!
    expect(isClose(close)).toBe(true)
    expect(isClose('nope')).toBe(false)
  })

  it('brotherhoodLine 含文字', () => {
    expect(brotherhoodLine(sects[0])).toContain(brotherhoodOf(sects[0])!.text)
  })
})
