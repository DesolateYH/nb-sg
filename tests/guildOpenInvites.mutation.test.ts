import { describe, expect, it } from 'vitest'
import { openInvites } from '../shared/guildOpenInvites'

describe('guildOpenInvites 变异硬化', () => {
  it('邀请列表里的 null 条目跳过，不抛错', () => {
    expect(() => openInvites([null] as never, 10)).not.toThrow()
    expect(openInvites([null] as never, 10)).toEqual([])
  })
})
