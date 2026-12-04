import { describe, expect, it } from 'vitest'
import { awayMembers } from '../shared/guildAwayMembers'

describe('guildAwayMembers 变异硬化', () => {
  it('成员列表里的 null 条目跳过，不抛错', () => {
    expect(() => awayMembers([null] as never, 10)).not.toThrow()
    expect(awayMembers([null] as never, 10)).toEqual([])
  })
})
