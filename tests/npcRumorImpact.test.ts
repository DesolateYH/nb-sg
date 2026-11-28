import { describe, it, expect } from 'vitest'
import {
  IMPACTS, impactOf, impactLine, isHarmful, impactScore, impactRumors,
} from '../shared/rumor/npcRumorImpact'

describe('传闻影响', () => {
  it('每条传闻都有影响', () => {
    expect(Object.keys(IMPACTS).length).toBeGreaterThan(0)
    for (const i of Object.values(IMPACTS)) {
      expect(i.text.length).toBeGreaterThan(0)
      expect(Number.isInteger(i.score)).toBe(true)
    }
  })

  it('impactOf 返回副本，未知给 null', () => {
    const id = impactRumors()[0]
    const got = impactOf(id)!
    expect(got).toEqual(IMPACTS[id])
    got.text = '污染'
    expect(impactOf(id)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(impactOf(bad)).toBeNull()
      expect(impactLine(bad)).toBe('')
      expect(isHarmful(bad)).toBe(false)
      expect(impactScore(bad)).toBe(0)
    }
  })

  it('impactScore 与影响一致', () => {
    for (const id of impactRumors()) expect(impactScore(id)).toBe(IMPACTS[id].score)
  })

  it('isHarmful 只认负面传闻', () => {
    const id = impactRumors()[0]
    expect(isHarmful(id)).toBe(IMPACTS[id].score < 0)
    expect(isHarmful('nope')).toBe(false)
  })

  it('impactRumors / impactLine 守门', () => {
    expect(impactRumors().length).toBe(Object.keys(IMPACTS).length)
    expect(impactLine(impactRumors()[0])).toContain(IMPACTS[impactRumors()[0]].text)
  })
})
