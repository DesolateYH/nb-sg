import { describe, expect, it } from 'vitest'
import { memberAvatarHue } from '../shared/memberAvatarHue'

describe('memberAvatarHue 成员头像色相', () => {
  it('同一个成员 id 永远得到同一个色相', () => {
    expect(memberAvatarHue('p-1001')).toBe(memberAvatarHue('p-1001'))
  })

  it('色相是 0 到 359 之间的整数', () => {
    for (const id of ['a', 'p1', '青云', 'x'.repeat(40)]) {
      const h = memberAvatarHue(id)!
      expect(Number.isInteger(h)).toBe(true)
      expect(h).toBeGreaterThanOrEqual(0)
      expect(h).toBeLessThan(360)
    }
  })

  it('不同成员大体分散开（抽样 60 人至少 20 种色相）', () => {
    const seen = new Set<number>()
    for (let i = 0; i < 60; i++) seen.add(memberAvatarHue(`p${i}`)!)
    expect(seen.size).toBeGreaterThanOrEqual(20)
  })

  it('空 id 或非字符串给 null', () => {
    expect(memberAvatarHue('')).toBeNull()
    expect(memberAvatarHue(undefined as unknown as string)).toBeNull()
  })
})
