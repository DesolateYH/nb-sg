import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import { ANNIVERSARIES, anniversaryOf, anniversaryLine, yearsActive, isOld, anniversaryIds } from '../shared/jianghu/sectAnniversary'

const sects = SECTS.map((s) => s.id)

describe('门派纪年', () => {
  it('每派都有创立年份', () => {
    for (const id of sects) {
      const a = anniversaryOf(id)!
      expect(a.text.length).toBeGreaterThan(0)
      expect(a.founded).toBeGreaterThan(0)
    }
  })

  it('anniversaryOf 返回副本，未知给 null', () => {
    const a = anniversaryOf(sects[0])!
    a.text = '污染'
    expect(anniversaryOf(sects[0])!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(anniversaryOf(bad)).toBeNull()
      expect(anniversaryLine(bad)).toBe('')
      expect(yearsActive(bad, 1000)).toBe(0)
      expect(isOld(bad, 1000)).toBe(false)
    }
  })

  it('anniversaryIds 覆盖全部', () => {
    expect(anniversaryIds()).toEqual(sects)
  })

  it('yearsActive 按当前年份算，坏年份退 0', () => {
    const a = anniversaryOf(sects[0])!
    expect(yearsActive(sects[0], a.founded + 10)).toBe(10)
    expect(yearsActive(sects[0], a.founded)).toBe(0)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(yearsActive(sects[0], bad)).toBe(0)
    }
  })

  it('isOld 只认够久的门派', () => {
    const a = anniversaryOf(sects[0])!
    expect(isOld(sects[0], a.founded + 100)).toBe(true)
    expect(isOld(sects[0], a.founded)).toBe(false)
    expect(anniversaryLine(sects[0]).length).toBeGreaterThan(0)
  })
})
