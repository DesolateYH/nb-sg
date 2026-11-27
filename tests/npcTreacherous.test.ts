import { describe, it, expect } from 'vitest'
import { TREACHEROUSSES, treacherousOf, treacherousLine, treacherousLevel, isTreacherous, treacherousIds } from '../shared/social/npcTreacherous'

describe('NPC 背信', () => {
  it('每人都有背信记录', () => {
    for (const key of Object.keys(TREACHEROUSSES)) {
      const v = treacherousOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('treacherousOf 返回副本，未知给 null', () => {
    const key = Object.keys(TREACHEROUSSES)[0]
    const v = treacherousOf(key)!
    v.text = '污染'
    expect(treacherousOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(treacherousOf(bad)).toBeNull()
      expect(treacherousLine(bad)).toBe('')
      expect(treacherousLevel(bad)).toBe(0)
      expect(isTreacherous(bad)).toBe(false)
    }
  })

  it('treacherousIds 与表键一致', () => {
    expect(treacherousIds()).toEqual(Object.keys(TREACHEROUSSES))
  })

  it('treacherousLevel / isTreacherous 一致', () => {
    for (const key of Object.keys(TREACHEROUSSES)) expect(treacherousLevel(key)).toBe(treacherousOf(key)!.level)
    const hit = Object.keys(TREACHEROUSSES).find((k) => treacherousLevel(k) >= 6)!
    expect(isTreacherous(hit)).toBe(true)
    expect(isTreacherous('nope')).toBe(false)
  })

  it('treacherousLine 含文字', () => {
    const key = Object.keys(TREACHEROUSSES)[0]
    expect(treacherousLine(key)).toContain(treacherousOf(key)!.text)
  })
})
