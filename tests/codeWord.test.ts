import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import {
  CODEWORDS, challengeOf, responseOf, tryCode, codeLine, codeSects,
} from '../shared/rumor/codeWord'

describe('门派切口暗语', () => {
  it('每派都有切口与回应', () => {
    for (const s of SECTS) {
      expect(challengeOf(s.id).length).toBeGreaterThan(0)
      expect(responseOf(s.id).length).toBeGreaterThan(0)
    }
  })

  it('tryCode 对上切口才通过（忽略首尾空白）', () => {
    const s = SECTS[0].id
    expect(tryCode(s, `  ${responseOf(s)}  `)).toBe(true)
    expect(tryCode(s, 'nope')).toBe(false)
    expect(tryCode(s, 42)).toBe(false)
  })

  it('未知门派 / 原型链键守门', () => {
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(challengeOf(bad)).toBe('')
      expect(responseOf(bad)).toBe('')
      expect(tryCode(bad, 'x')).toBe(false)
      expect(codeLine(bad)).toBe('')
    }
  })

  it('codeSects 列有切口的门派', () => {
    for (const s of SECTS) expect(codeSects()).toContain(s.id)
  })

  it('codeLine 含切口，CODEWORDS 覆盖门派', () => {
    const s = SECTS[0].id
    expect(codeLine(s)).toContain(challengeOf(s))
    expect(Object.prototype.hasOwnProperty.call(CODEWORDS, s)).toBe(true)
  })
})
