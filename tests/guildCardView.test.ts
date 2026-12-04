import { describe, expect, it } from 'vitest'
import { guildCardView } from '../shared/guildCardView'
import { guildNameForDisplay } from '../shared/guildNameClip'
import { emblemSwatch } from '../shared/guildEmblemSwatch'
import { guildSloganOfDay } from '../shared/guildSloganDaily'

describe('guildCardView 帮会名片展示数据', () => {
  it('名字、徽记色块、当日口号各自与对应纯函数一致', () => {
    const v = guildCardView('青云阁', 3)
    expect(v).not.toBeNull()
    expect(v!.name).toBe(guildNameForDisplay('青云阁'))
    const sw = emblemSwatch('青云阁')!
    expect(v!.shape).toBe(sw.shape)
    expect(v!.color).toBe(sw.color)
    expect(v!.hex).toBe(sw.hex)
    expect(v!.slogan).toBe(guildSloganOfDay('青云阁', 3))
  })

  it('超长帮会名按展示规则截断，名片上不溢出', () => {
    const long = '一二三四五六七八九十一二三四五六七八九十'
    const v = guildCardView(long, 0)
    expect(v!.name).toBe(guildNameForDisplay(long))
    expect(v!.name.endsWith('…')).toBe(true)
  })

  it('空名或非字符串名没有名片，给 null', () => {
    expect(guildCardView('', 0)).toBeNull()
    expect(guildCardView(undefined as unknown as string, 0)).toBeNull()
  })

  it('非法日序号时口号退回第 0 日的基础口号', () => {
    const v = guildCardView('天机楼', Number.NaN)
    expect(v!.slogan).toBe(guildSloganOfDay('天机楼', 0))
  })
})
