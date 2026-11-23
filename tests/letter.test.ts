import { describe, it, expect } from 'vitest'
import { letterOf, lettersFound, letterHint, LETTERS } from '../shared/world/letter'

describe('letter — 世界里能捡到的书信', () => {
  it('数封书信各有标题/寄信人/正文/发现地点', () => {
    expect(LETTERS.length).toBeGreaterThan(0)
    for (const l of LETTERS) {
      expect(l.title.length).toBeGreaterThan(0)
      expect(l.from.length).toBeGreaterThan(0)
      expect(l.body.length).toBeGreaterThan(0)
      expect(l.foundAt.length).toBeGreaterThan(0)
    }
  })

  it('未知 id / 原型键查不到', () => {
    expect(letterOf('nope')).toBeNull()
    expect(letterOf('toString')).toBeNull()
    expect(letterOf(1)).toBeNull()
  })

  it('按拾取 id 列表生成书信册，重复与假 id 不算', () => {
    const ids = LETTERS.map((l) => l.id)
    const found = lettersFound([ids[0], ids[0], 'nope', ids[1]])
    expect(found.length).toBe(2)
    expect(found.map((f) => f.id)).toEqual([ids[0], ids[1]])
  })

  it('提示指向未捡书信，全捡完返回空串', () => {
    expect(letterHint([]).length).toBeGreaterThan(0)
    expect(letterHint(LETTERS.map((l) => l.id))).toBe('')
    expect(letterHint(null as never).length).toBeGreaterThan(0)
  })
})
