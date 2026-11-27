import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import { DOCTRINES, doctrineOf, doctrineLine, doctrineCode, isDoctrine, doctrineIds } from '../shared/jianghu/sectDoctrine'

describe('门派教义', () => {
  it('每派都有教义', () => {
    for (const s of SECTS) {
      const d = doctrineOf(s.id)!
      expect(d.text.length).toBeGreaterThan(0)
      expect(d.code.length).toBeGreaterThan(0)
    }
  })

  it('doctrineOf 返回副本，未知给 null', () => {
    const d = doctrineOf(SECTS[0].id)!
    d.text = '污染'
    expect(doctrineOf(SECTS[0].id)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(doctrineOf(bad)).toBeNull()
      expect(doctrineLine(bad)).toBe('')
      expect(doctrineCode(bad)).toBe('')
      expect(isDoctrine(bad, 'x')).toBe(false)
    }
  })

  it('doctrineIds 覆盖全部', () => {
    expect(doctrineIds()).toEqual(SECTS.map((s) => s.id))
  })

  it('doctrineCode / isDoctrine 一致', () => {
    for (const s of SECTS) expect(doctrineCode(s.id)).toBe(doctrineOf(s.id)!.code)
    const code = doctrineOf(SECTS[0].id)!.code
    expect(isDoctrine(SECTS[0].id, code)).toBe(true)
    expect(isDoctrine(SECTS[0].id, 'nope')).toBe(false)
  })

  it('doctrineLine 含教义', () => {
    expect(doctrineLine(SECTS[0].id)).toContain(doctrineOf(SECTS[0].id)!.text)
  })
})
