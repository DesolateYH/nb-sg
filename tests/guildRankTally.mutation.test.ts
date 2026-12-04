import { describe, expect, it } from 'vitest'
import { rankTally } from '../shared/guildRankTally'

describe('guildRankTally 变异硬化', () => {
  it('成员列表里的 null 条目跳过，不抛错，没有有效职位时返回空', () => {
    expect(() => rankTally([null] as never)).not.toThrow()
    expect(rankTally([null] as never)).toEqual([])
  })
})
