import { describe, it, expect } from 'vitest'
import { petMoodOf, petMoodLine, PET_HUNGRY_AT } from '../shared/petMood'

describe('petMood 宠物心情（demo 自创阈值与文案）', () => {
  it('饱腹不超过 PET_HUNGRY_AT 时一律饿，亲密度再高也不例外', () => {
    expect(petMoodOf(PET_HUNGRY_AT, 999)).toBe('hungry')
    expect(petMoodOf(0, 1000)).toBe('hungry')
  })

  it('饱腹够了且亲密度到「亲近」以上是开心', () => {
    expect(petMoodOf(PET_HUNGRY_AT + 1, 300)).toBe('happy')
    expect(petMoodOf(100, 1000)).toBe('happy')
  })

  it('亲密度不到「相熟」（100）时怕生，闷闷的', () => {
    expect(petMoodOf(50, 0)).toBe('sad')
    expect(petMoodOf(50, 99)).toBe('sad')
  })

  it('其余情况平静；相熟到亲近之间归为平静', () => {
    expect(petMoodOf(50, 100)).toBe('calm')
    expect(petMoodOf(50, 299)).toBe('calm')
  })

  it('非有限饱腹按空腹处理，心情为饿', () => {
    expect(petMoodOf(Number.NaN, 500)).toBe('hungry')
  })

  it('petMoodLine 给每种心情一句文案；未知心情与原型链键返回空串', () => {
    for (const m of ['hungry', 'happy', 'calm', 'sad'] as const) {
      expect(petMoodLine(m).length).toBeGreaterThan(0)
    }
    for (const bad of ['toString', 'constructor', '__proto__', 'nope', null, 3]) {
      expect(petMoodLine(bad)).toBe('')
    }
  })
})
