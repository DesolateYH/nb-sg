import { describe, expect, it } from 'vitest'
import { awayMembers, type AwayMemberInput } from '../shared/guildAwayMembers'

const TODAY = 100

describe('guildAwayMembers 久未露面成员', () => {
  it('只列出「久未露面」档的成员，按离线天数从多到少排，同天数按 id 升序', () => {
    const list: AwayMemberInput[] = [
      { id: 'a', name: '甲', lastActiveDay: 90 },
      { id: 'b', name: '乙', lastActiveDay: 99 },
      { id: 'c', name: '丙', lastActiveDay: 92 },
      { id: 'e', name: '丁', lastActiveDay: 90 },
    ]
    const out = awayMembers(list, TODAY)
    expect(out.map((m) => m.id)).toEqual(['a', 'e', 'c'])
    expect(out[0].daysAgo).toBe(10)
    expect(out[0].name).toBe('甲')
  })

  it('上次露面日非法的成员跳过，不猜', () => {
    const out = awayMembers(
      [
        { id: 'x', name: '戊', lastActiveDay: Number.NaN },
        { id: 'y', name: '己', lastActiveDay: 1 },
      ],
      TODAY,
    )
    expect(out.map((m) => m.id)).toEqual(['y'])
  })

  it('没有久未露面的成员时给空数组', () => {
    expect(awayMembers([{ id: 'b', name: '乙', lastActiveDay: 99 }], TODAY)).toEqual([])
    expect(awayMembers(null, TODAY)).toEqual([])
  })
})
