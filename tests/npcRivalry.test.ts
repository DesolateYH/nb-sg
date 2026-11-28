import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import {
  RIVALRIES, rivalryOf, rivalryLevel, rivalryLine, rivalryPairs,
} from '../shared/npc/npcRivalry'

const sects = SECTS.map((s) => s.id)

describe('门派竞争', () => {
  it('竞争对都是真实门派，无自竞争', () => {
    expect(RIVALRIES.length).toBeGreaterThan(0)
    for (const [a, b] of RIVALRIES) {
      expect(sects).toContain(a)
      expect(sects).toContain(b)
      expect(a).not.toBe(b)
    }
  })

  it('rivalryOf 两序同值，未知给 null', () => {
    const [a, b] = RIVALRIES[0]
    expect(rivalryOf(a, b)).toEqual(rivalryOf(b, a))
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(rivalryOf(bad, a)).toBeNull()
      expect(rivalryLevel(bad, 0)).toBe(0)
      expect(rivalryLine(bad, 0)).toBe('')
    }
    expect(rivalryOf(a, a)).toBeNull()
  })

  it('rivalryLevel 按 tick 起伏，坏 tick 退 0', () => {
    const [a] = RIVALRIES[0]
    expect(rivalryLevel(a, 0)).toBeGreaterThanOrEqual(0)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(rivalryLevel(a, bad)).toBe(rivalryLevel(a, 0))
    }
    expect(rivalryLevel('nope', 100)).toBe(0)
  })

  it('合法竞争对必须查得到 base，且两序返回同一对象', () => {
    const r1 = rivalryOf('行商', '守陵人之后')!
    const r2 = rivalryOf('守陵人之后', '行商')!
    expect(r1).not.toBeNull()
    expect(r1.base).toBe(5)
    expect(r1).toEqual(r2)
    expect(rivalryOf('铸剑一脉', '守陵人之后')!.base).toBe(3)
    expect(rivalryLevel('行商', 0)).toBe(6)
  })

  it('rivalryPairs 列全部竞争对', () => {
    expect(rivalryPairs()).toEqual(RIVALRIES.map((p) => [...p]))
  })

  it('rivalryLine 含门派与烈度', () => {
    const [a, b] = RIVALRIES[0]
    const line = rivalryLine(a, 0)
    expect(line).toContain(a)
    expect(line).toContain(b)
  })
})
