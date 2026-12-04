import { describe, expect, it } from 'vitest'
import { emblemOf, fnv1a } from '../shared/guildEmblem'

describe('guildEmblem 变异硬化', () => {
  it('FNV-1a 与公开测试向量一致：空串为偏移基数，"a" 与 "foobar" 的哈希固定', () => {
    expect(fnv1a('')).toBe(0x811c9dc5)
    expect(fnv1a('a')).toBe(0xe40c292c)
    expect(fnv1a('foobar')).toBe(0xbf9cf968)
  })

  it('徽记颜色取哈希的高 16 位：foobar 为金色（取 17 位会得墨色）', () => {
    expect(emblemOf('foobar')).toMatchObject({ shape: '云', color: '金' })
  })
})
