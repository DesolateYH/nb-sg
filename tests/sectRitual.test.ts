import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import { RITUALS, ritualOf, ritualLine, ritualFreq, isAnnual, ritualIds } from '../shared/jianghu/sectRitual'

const sects = SECTS.map((s) => s.id)

describe('门派仪式', () => {
  it('每派都有仪式', () => {
    for (const id of sects) {
      const r = ritualOf(id)!
      expect(r.text.length).toBeGreaterThan(0)
      expect(r.freq).toBeGreaterThan(0)
    }
  })

  it('ritualOf 返回副本，未知给 null', () => {
    const r = ritualOf(sects[0])!
    r.text = '污染'
    expect(ritualOf(sects[0])!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(ritualOf(bad)).toBeNull()
      expect(ritualLine(bad)).toBe('')
      expect(ritualFreq(bad)).toBe(0)
      expect(isAnnual(bad)).toBe(false)
    }
  })

  it('ritualIds 覆盖全部', () => {
    expect(ritualIds()).toEqual(sects)
  })

  it('ritualFreq / isAnnual 一致', () => {
    for (const id of sects) expect(ritualFreq(id)).toBe(ritualOf(id)!.freq)
    const annual = sects.find((id) => ritualFreq(id) >= 100)!
    expect(isAnnual(annual)).toBe(true)
    expect(isAnnual('nope')).toBe(false)
  })

  it('ritualLine 含仪式文字', () => {
    expect(ritualLine(sects[0])).toContain(ritualOf(sects[0])!.text)
  })
})
