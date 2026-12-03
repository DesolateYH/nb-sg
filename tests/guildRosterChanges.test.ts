import { describe, it, expect } from 'vitest'
import { rosterChanges } from '../shared/guildRosterChanges'
import type { GuildMember } from '../shared/guildRoster'

const m = (id: string, rank: string, name = id): GuildMember => ({
  id, name, rank, level: 10, contribution: 0, online: true,
})

describe('帮会花名册变动通知（guildRosterChanges）', () => {
  it('新增成员、离开成员、职位变化各出一条通知，顺序固定为加入、离开、职位', () => {
    const prev = [m('a', 'member', '甲'), m('b', 'elder', '乙')]
    const next = [m('a', 'elder', '甲'), m('c', 'member', '丙')]
    expect(rosterChanges(prev, next)).toEqual([
      '丙加入了帮会',
      '乙离开了帮会',
      '甲职位由帮众变为长老',
    ])
  })

  it('两份名单完全相同时没有通知', () => {
    const list = [m('a', 'member'), m('b', 'leader')]
    expect(rosterChanges(list, list.map((x) => ({ ...x })))).toEqual([])
  })

  it('任一快照缺失（null / 非数组）时不发通知，避免无基线时刷屏或误报离开', () => {
    const list = [m('a', 'member')]
    expect(rosterChanges(null, list)).toEqual([])
    expect(rosterChanges(list, null)).toEqual([])
    expect(rosterChanges(null, null)).toEqual([])
    expect(rosterChanges('x' as unknown as GuildMember[], list)).toEqual([])
  })

  it('没有名字的成员用 id 代替显示，无 id 的脏记录直接忽略', () => {
    const prev: GuildMember[] = []
    const next = [m('zz', 'member', ''), null as unknown as GuildMember, { name: 'ghost' } as unknown as GuildMember]
    expect(rosterChanges(prev, next)).toEqual(['zz加入了帮会'])
  })

  it('职位变成未知值时显示「未知职位」，不输出空串', () => {
    const r = rosterChanges([m('a', 'member', '甲')], [m('a', 'boss', '甲')])
    expect(r).toEqual(['甲职位由帮众变为未知职位'])
  })

  it('不修改调用方传入的名单', () => {
    const prev = [m('a', 'member')]
    const next = [m('a', 'leader')]
    const snapPrev = JSON.stringify(prev)
    const snapNext = JSON.stringify(next)
    rosterChanges(prev, next)
    expect(JSON.stringify(prev)).toBe(snapPrev)
    expect(JSON.stringify(next)).toBe(snapNext)
  })
})
