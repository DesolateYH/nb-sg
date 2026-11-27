import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  FRIENDS, friendsOf, friendCount, friendLine, isFriend, friendIds,
} from '../shared/npc/npcFriendCircle'

const ids = NPC_PROFILES.map((p) => p.id)

describe('NPC 朋友圈', () => {
  it('好友关系只含有效 NPC 且无自己', () => {
    for (const id of ids) {
      for (const f of FRIENDS[id]) {
        expect(ids).toContain(f)
        expect(f).not.toBe(id)
      }
    }
  })

  it('friendsOf 按信任过滤并返回副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(friendsOf(bad, 100)).toEqual([])
      expect(friendCount(bad, 100)).toBe(0)
      expect(friendLine(bad, 100)).toBe('')
      expect(isFriend(bad, ids[0], 100)).toBe(false)
      expect(friendIds(bad)).toEqual([])
    }
    const list = friendsOf('huolang', 100)
    expect(list.length).toBeGreaterThan(0)
    list.push('污染')
    expect(friendsOf('huolang', 100)).not.toContain('污染')
  })

  it('信任越低好友越少', () => {
    expect(friendsOf('huolang', 0).length).toBeLessThanOrEqual(friendsOf('huolang', 100).length)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(friendsOf('huolang', bad)).toEqual(friendsOf('huolang', 0))
    }
  })

  it('friendCount / friendIds 一致', () => {
    for (const id of ids) {
      expect(friendCount(id, 100)).toBe(friendsOf(id, 100).length)
      expect(friendIds(id)).toContain(friendsOf(id, 100)[0])
    }
  })

  it('isFriend 与 friendLine 守门', () => {
    const f = friendsOf('huolang', 100)[0]
    expect(isFriend('huolang', f, 100)).toBe(true)
    expect(isFriend('huolang', 'nope', 100)).toBe(false)
    expect(friendLine('huolang', 100)).toContain(f)
  })
})
