import { describe, expect, it } from 'vitest'
import { EMBLEM_COLORS, EMBLEM_SHAPES, emblemOf } from '../shared/guildEmblem'

describe('guildEmblem 帮会徽记', () => {
  it('同一个帮会名永远得到同一枚徽记（两端同值）', () => {
    expect(emblemOf('青云阁')).toEqual(emblemOf('青云阁'))
    expect(emblemOf('青云阁')).not.toBeNull()
  })

  it('非字符串或空名字给 null', () => {
    expect(emblemOf('')).toBeNull()
    expect(emblemOf(undefined as unknown as string)).toBeNull()
    expect(emblemOf(42 as unknown as string)).toBeNull()
    expect(emblemOf(null as unknown as string)).toBeNull()
  })

  it('下标落在形状表和色表之内，且带回对应名称', () => {
    const e = emblemOf('天机楼')!
    expect(e.shapeIndex).toBeGreaterThanOrEqual(0)
    expect(e.shapeIndex).toBeLessThan(EMBLEM_SHAPES.length)
    expect(e.colorIndex).toBeGreaterThanOrEqual(0)
    expect(e.colorIndex).toBeLessThan(EMBLEM_COLORS.length)
    expect(e.shape).toBe(EMBLEM_SHAPES[e.shapeIndex])
    expect(e.color).toBe(EMBLEM_COLORS[e.colorIndex])
  })

  it('不同的帮会名大体会分散到不同的徽记（抽样 60 个名字至少有 4 种形状）', () => {
    const shapes = new Set<string>()
    for (let i = 0; i < 60; i++) shapes.add(emblemOf(`帮会${i}`)!.shape)
    expect(shapes.size).toBeGreaterThanOrEqual(4)
  })

  it('形状表与色表各自无重复', () => {
    expect(new Set(EMBLEM_SHAPES).size).toBe(EMBLEM_SHAPES.length)
    expect(new Set(EMBLEM_COLORS).size).toBe(EMBLEM_COLORS.length)
  })
})
