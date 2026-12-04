import { describe, expect, it } from 'vitest'
import { EMBLEM_COLORS, EMBLEM_SHAPES, emblemOf } from '../shared/guildEmblem'
import { emblemLabel } from '../shared/guildEmblemLabel'
import { EMBLEM_HEX, emblemSwatch } from '../shared/guildEmblemSwatch'

describe('emblemSwatch 徽记的展示色块', () => {
  it('色表与底色表一一对应，每个底色一个不同的十六进制色', () => {
    expect(EMBLEM_HEX).toHaveLength(EMBLEM_COLORS.length)
    for (const hex of EMBLEM_HEX) expect(hex).toMatch(/^#[0-9a-f]{6}$/)
    expect(new Set(EMBLEM_HEX).size).toBe(EMBLEM_COLORS.length)
  })

  it('形状与底色和 emblemOf 一致，拼起来与 emblemLabel 相同', () => {
    for (const name of ['青云阁', '天机楼', '落霞坊']) {
      const s = emblemSwatch(name)
      expect(s).not.toBeNull()
      expect(`${s!.color}${s!.shape}`).toBe(emblemLabel(name))
      expect(s!.shape).toBe(emblemOf(name)!.shape)
      expect(EMBLEM_SHAPES).toContain(s!.shape)
    }
  })

  it('同一帮会名永远得到同一色块', () => {
    expect(emblemSwatch('断剑门')).toEqual(emblemSwatch('断剑门'))
  })

  it('色块的 hex 取自色表', () => {
    const s = emblemSwatch('青云阁')!
    const idx = EMBLEM_COLORS.indexOf(s.color as (typeof EMBLEM_COLORS)[number])
    expect(idx).toBeGreaterThanOrEqual(0)
    expect(s.hex).toBe(EMBLEM_HEX[idx])
  })

  it('空名或非字符串名给 null', () => {
    expect(emblemSwatch('')).toBeNull()
    expect(emblemSwatch(undefined as unknown as string)).toBeNull()
  })
})
