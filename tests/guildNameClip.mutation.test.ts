import { describe, expect, it } from 'vitest'
import { GUILD_NAME_SHOW_MAX, guildNameForDisplay } from '../shared/guildNameClip'

describe('guildNameClip 变异硬化', () => {
  it('恰好 GUILD_NAME_SHOW_MAX 个字的帮名原样显示，不被截断成省略号形式', () => {
    const name = '一'.repeat(GUILD_NAME_SHOW_MAX)
    expect(guildNameForDisplay(name)).toBe(name)
  })
})
