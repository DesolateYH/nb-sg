import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  PREFERENCES, preferenceScore, likedItems, isLiked, giftReply, preferenceLine,
} from '../shared/relation/giftPreference'

describe('赠礼偏好', () => {
  it('每名 NPC 都有偏好表，分数为非负整数', () => {
    for (const p of NPC_PROFILES) {
      const table = PREFERENCES[p.id]
      expect(table).toBeDefined()
      for (const v of Object.values(table)) {
        expect(Number.isInteger(v)).toBe(true)
        expect(v).toBeGreaterThanOrEqual(0)
      }
    }
  })

  it('preferenceScore 取偏好分，未知 / 原型链键给 0', () => {
    for (const p of NPC_PROFILES) {
      const item = likedItems(p.id)[0]
      expect(preferenceScore(p.id, item)).toBeGreaterThan(0)
    }
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(preferenceScore('huolang', bad)).toBe(0)
      expect(preferenceScore(bad, 'zhusun')).toBe(0)
      expect(likedItems(bad)).toEqual([])
      expect(isLiked(bad, 'zhusun')).toBe(false)
      expect(giftReply(bad, 'zhusun', 'stranger').accepted).toBe(false)
      expect(preferenceLine(bad)).toBe('')
    }
  })

  it('likedItems 按分数降序，返回新数组', () => {
    const items = likedItems('huolang')
    expect(items.length).toBeGreaterThan(0)
    for (let i = 1; i < items.length; i++) {
      expect(preferenceScore('huolang', items[i])).toBeLessThanOrEqual(preferenceScore('huolang', items[i - 1]))
    }
    items.push('污染')
    expect(likedItems('huolang')).not.toContain('污染')
  })

  it('isLiked 只认偏好分大于 0 的物品', () => {
    expect(isLiked('huolang', likedItems('huolang')[0])).toBe(true)
    expect(isLiked('huolang', 'nope')).toBe(false)
  })

  it('giftReply：送对收下，送错婉拒，信赖全收', () => {
    const good = likedItems('huolang')[0]
    expect(giftReply('huolang', good, 'stranger').accepted).toBe(true)
    expect(giftReply('huolang', 'nope', 'stranger').accepted).toBe(false)
    expect(giftReply('huolang', 'nope', 'trusted').accepted).toBe(true)
    expect(giftReply('huolang', good, 'nope').accepted).toBe(false)
  })

  it('preferenceLine 列最爱物品', () => {
    expect(preferenceLine('huolang')).toContain(likedItems('huolang')[0])
  })
})
