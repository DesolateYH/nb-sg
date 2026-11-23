import { describe, it, expect } from 'vitest'
import { folkloreOf, allFolklore, folkloreQuote, MOB_TYPES } from '../shared/world/monsterFolklore'
import { MOBS } from '../shared/mobs'

describe('monsterFolklore — 怪物生态风物', () => {
  it('四种怪各有一段风物，类型与 MOBS 一致', () => {
    expect(MOB_TYPES.slice().sort()).toEqual(Object.keys(MOBS).sort())
    for (const t of MOB_TYPES) {
      const f = folkloreOf(t)
      expect(f).not.toBeNull()
      expect(f!.text.length).toBeGreaterThan(0)
      expect(f!.habitat.length).toBeGreaterThan(0)
    }
  })

  it('未知类型 / 原型键返回 null', () => {
    expect(folkloreOf('nope')).toBeNull()
    expect(folkloreOf('toString')).toBeNull()
    expect(folkloreOf(1)).toBeNull()
  })

  it('allFolklore 返回四条，文案互不相同', () => {
    const all = allFolklore()
    expect(all.length).toBe(4)
    expect(new Set(all.map((f) => f.text)).size).toBe(4)
  })

  it('名言随怪种不同，未知返回空串', () => {
    expect(folkloreQuote('zhuyeqing').length).toBeGreaterThan(0)
    expect(folkloreQuote('zhuyeqing')).not.toBe(folkloreQuote('xiaohongzhu'))
    expect(folkloreQuote('nope')).toBe('')
  })
})
