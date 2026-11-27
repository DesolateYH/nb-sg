import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  VOLUMES, volumeOf, volumeText, volumeLevel, isShout, volumeMoods,
} from '../shared/dialogueview/dialogueVolume'

describe('对话音量', () => {
  it('每人都有音量表，音量为非负整数', () => {
    for (const p of NPC_PROFILES) {
      expect(Object.keys(VOLUMES[p.id]).length).toBeGreaterThan(0)
      for (const v of Object.values(VOLUMES[p.id])) {
        expect(Number.isInteger(v)).toBe(true)
        expect(v).toBeGreaterThanOrEqual(0)
      }
    }
  })

  it('volumeOf 按心情取，未知给 0', () => {
    const moods = volumeMoods('huolang')
    expect(volumeOf('huolang', moods[0])).toBeGreaterThanOrEqual(0)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(volumeOf(bad, 'calm')).toBe(0)
      expect(volumeText(bad, 'calm')).toBe('')
      expect(volumeLevel(bad, 'calm')).toBe(0)
      expect(isShout(bad, 'calm')).toBe(false)
      expect(volumeMoods(bad)).toEqual([])
    }
    expect(volumeOf('huolang', 'nope')).toBe(0)
  })

  it('volumeLevel 与音量一致', () => {
    const m = volumeMoods('huolang')[0]
    expect(volumeLevel('huolang', m)).toBe(volumeOf('huolang', m))
  })

  it('isShout 只认高音量', () => {
    expect(isShout('huolang', 'angry')).toBe(true)
    expect(isShout('huolang', 'quiet')).toBe(false)
  })

  it('原型链键作为心情时不泄漏继承成员', () => {
    for (const key of ['toString', 'constructor', '__proto__', 'hasOwnProperty']) {
      expect(volumeText('huolang', key)).toBe('')
    }
  })

  it('volumeText / volumeMoods 守门', () => {
    expect(volumeText('huolang', 'angry').length).toBeGreaterThan(0)
    expect(volumeMoods('huolang')).toContain('quiet')
    expect(volumeMoods('huolang')).toContain('angry')
  })
})
