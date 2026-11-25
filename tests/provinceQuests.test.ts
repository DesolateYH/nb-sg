import { describe, it, expect } from 'vitest'
import {
  PROVINCE_QUESTS, provinceQuestOf, questsInProvince,
  provincePrerequisitesOf, provinceUnlocked, provinceNextQuests, provinceAllDone,
} from '../shared/world/provinceQuests'

describe('provinceQuests 九域任务表', () => {
  it('九域各两步共十八步，id 唯一，中州是唯一无门禁的起点', () => {
    expect(PROVINCE_QUESTS).toHaveLength(18)
    expect(new Set(PROVINCE_QUESTS.map((q) => q.id)).size).toBe(18)
    expect(new Set(PROVINCE_QUESTS.map((q) => q.province)).size).toBe(9)
    expect(PROVINCE_QUESTS.filter((q) => q.gate === null).map((q) => q.id))
      .toEqual(['pq-zhongzhou-1', 'pq-zhongzhou-2'])
    expect(provinceQuestOf('pq-zhongzhou-1')?.title).toBe('中州启程')
  })

  it('按域查任务返回两份，坏 id / 原型链键查不到', () => {
    expect(questsInProvince('r0c1').map((q) => q.id))
      .toEqual(['pq-tianqiong-1', 'pq-tianqiong-2'])
    expect(questsInProvince('nope')).toEqual([])
    expect(provinceQuestOf('toString')).toBeNull()
    expect(provinceQuestOf(null)).toBeNull()
  })

  it(' prerequisites 与解锁判据按链推进，未知 id 恒加锁', () => {
    expect(provincePrerequisitesOf('pq-tianqiong-1')).toEqual(['pq-zhongzhou-2'])
    expect(provinceUnlocked('pq-zhongzhou-1', [])).toBe(true)
    expect(provinceUnlocked('pq-tianqiong-1', [])).toBe(false)
    expect(provinceUnlocked('pq-tianqiong-1', ['pq-zhongzhou-2'])).toBe(true)
    expect(provinceUnlocked('toString', [])).toBe(false)
  })

  it('可接前沿随完成集合推进，全通需要十八步齐全', () => {
    expect(provinceNextQuests([])).toEqual(['pq-zhongzhou-1'])
    expect(provinceNextQuests(['pq-zhongzhou-1'])).toEqual(['pq-zhongzhou-2'])
    expect(provinceNextQuests(['pq-zhongzhou-1', 'pq-zhongzhou-2']))
      .toEqual(['pq-tianqiong-1'])
    expect(provinceAllDone(PROVINCE_QUESTS.map((q) => q.id))).toBe(true)
    expect(provinceAllDone([])).toBe(false)
    expect(provinceAllDone(null as never)).toBe(false)
  })
})
