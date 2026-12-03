import { describe, expect, it } from 'vitest'
import { emblemOf, EMBLEM_COLORS, EMBLEM_SHAPES } from '../shared/guildEmblem'
import { emblemLabel } from '../shared/guildEmblemLabel'

describe('guildEmblemLabel 徽记简称', () => {
  it('两个字：底色 + 形状，与徽记本身一致', () => {
    const e = emblemOf('青云阁')!
    expect(emblemLabel('青云阁')).toBe(`${e.color}${e.shape}`)
    expect(Array.from(emblemLabel('青云阁'))).toHaveLength(2)
  })

  it('每个字都来自徽记的形状表或色表', () => {
    const label = emblemLabel('天机楼')
    const [color, shape] = Array.from(label)
    expect((EMBLEM_COLORS as readonly string[]).includes(color)).toBe(true)
    expect((EMBLEM_SHAPES as readonly string[]).includes(shape)).toBe(true)
  })

  it('非法的帮会名给空串', () => {
    expect(emblemLabel('')).toBe('')
    expect(emblemLabel(undefined as unknown as string)).toBe('')
  })
})
