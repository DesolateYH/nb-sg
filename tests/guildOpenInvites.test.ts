import { describe, expect, it } from 'vitest'
import { openInvites, type InviteRecord } from '../shared/guildOpenInvites'

const TODAY = 10

describe('guildOpenInvites 待处理邀请', () => {
  it('只列出仍有效的邀请，快到期的排在前面', () => {
    const list: InviteRecord[] = [
      { id: 'a', name: '甲', sentDay: 10 }, // 剩 3 天
      { id: 'b', name: '乙', sentDay: 9 }, // 剩 2 天
      { id: 'c', name: '丙', sentDay: 7 }, // 已过期
      { id: 'd', name: '丁', sentDay: 11 }, // 发出日在未来，非法
    ]
    const out = openInvites(list, TODAY)
    expect(out.map((i) => i.id)).toEqual(['b', 'a'])
    expect(out[0]).toEqual({ id: 'b', name: '乙', daysLeft: 2 })
  })

  it('剩余天数相同时按 id 升序', () => {
    const out = openInvites(
      [
        { id: 'z', name: '甲', sentDay: 10 },
        { id: 'm', name: '乙', sentDay: 10 },
      ],
      TODAY,
    )
    expect(out.map((i) => i.id)).toEqual(['m', 'z'])
  })

  it('没有有效邀请或输入非数组给空数组', () => {
    expect(openInvites([{ id: 'c', name: '丙', sentDay: 1 }], TODAY)).toEqual([])
    expect(openInvites(null, TODAY)).toEqual([])
  })
})
