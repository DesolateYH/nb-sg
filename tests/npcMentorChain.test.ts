import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  MENTORS, masterOf, ancestorOf, chainOf, mentorLine, mentorDepth,
} from '../shared/npc/npcMentorChain'

const ids = NPC_PROFILES.map((p) => p.id)

describe('NPC 师承链', () => {
  it('师承表只含有效 NPC 或空（无师）', () => {
    for (const id of ids) {
      expect(Object.prototype.hasOwnProperty.call(MENTORS, id)).toBe(true)
      const m = MENTORS[id]
      expect(m === '' || ids.includes(m)).toBe(true)
    }
  })

  it('masterOf 返回师父 id 或空串，未知给空串', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(masterOf(bad)).toBe('')
      expect(ancestorOf(bad)).toEqual([])
      expect(chainOf(bad)).toEqual([])
      expect(mentorLine(bad)).toBe('')
      expect(mentorDepth(bad)).toBe(0)
    }
  })

  it('ancestorOf 列出历代师父（不含自己）', () => {
    for (const id of ids) {
      const ancestors = ancestorOf(id)
      expect(ancestors).not.toContain(id)
      expect(new Set(ancestors).size).toBe(ancestors.length)
    }
  })

  it('chainOf 以自己开头， ancestorOf 接在后面', () => {
    for (const id of ids) {
      expect(chainOf(id)[0]).toBe(id)
      expect(chainOf(id).slice(1)).toEqual(ancestorOf(id))
    }
  })

  it('mentorDepth 与祖先数一致，mentorLine 含姓名', () => {
    for (const id of ids) {
      expect(mentorDepth(id)).toBe(ancestorOf(id).length)
      expect(mentorLine(id).length).toBeGreaterThan(0)
    }
  })
})
