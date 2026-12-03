import { describe, expect, it } from 'vitest'
import { SEARCH_MAX, searchMembers } from '../shared/guildMemberSearch'

const roster = [
  { id: 'p1', name: '青云' },
  { id: 'p2', name: 'Alpha' },
  { id: 'p3', name: '青松' },
  { id: 'p4', name: 'xABy' },
]

describe('guildMemberSearch 花名册搜索', () => {
  it('按名字子串匹配，保持花名册原有顺序', () => {
    expect(searchMembers(roster, '青').map((m) => m.id)).toEqual(['p1', 'p3'])
  })

  it('大小写不敏感', () => {
    expect(searchMembers(roster, 'alpha').map((m) => m.id)).toEqual(['p2'])
    expect(searchMembers(roster, 'ab').map((m) => m.id)).toEqual(['p4'])
  })

  it('空白或净化后为空的查询给空数组', () => {
    expect(searchMembers(roster, '   ')).toEqual([])
    expect(searchMembers(roster, '\u0007')).toEqual([])
  })

  it('查询先经净化：首尾的控制符变成空白并被修剪后再匹配', () => {
    expect(searchMembers(roster, '\u0007青云\u0007').map((m) => m.id)).toEqual(['p1'])
  })

  it('最多返回 SEARCH_MAX 条', () => {
    const many = Array.from({ length: SEARCH_MAX + 5 }, (_, i) => ({ id: `m${i}`, name: `同名${i}` }))
    expect(searchMembers(many, '同名')).toHaveLength(SEARCH_MAX)
  })

  it('非数组花名册给空数组，坏条目跳过', () => {
    expect(searchMembers(null, '青')).toEqual([])
    const dirty = [null, { id: 'x', name: 42 }, { id: 'p1', name: '青云' }] as unknown as typeof roster
    expect(searchMembers(dirty, '青').map((m) => m.id)).toEqual(['p1'])
  })
})
