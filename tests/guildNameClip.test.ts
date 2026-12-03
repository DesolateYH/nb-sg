import { describe, expect, it } from 'vitest'
import { GUILD_NAME_SHOW_MAX, guildNameForDisplay } from '../shared/guildNameClip'

describe('guildNameClip 帮会名展示截断', () => {
  it('短名原样显示', () => {
    expect(guildNameForDisplay('青云阁')).toBe('青云阁')
  })

  it('超长名截到上限个码点，末尾以省略号结尾', () => {
    const out = guildNameForDisplay('一二三四五六七八九十')
    expect(Array.from(out).length).toBe(GUILD_NAME_SHOW_MAX)
    expect(out.endsWith('…')).toBe(true)
  })

  it('截断不切断 emoji 代理对', () => {
    const name = '字'.repeat(GUILD_NAME_SHOW_MAX - 2) + '😀😀😀'
    const out = guildNameForDisplay(name)
    // 不留孤立代理项：高位后必须紧跟低位，低位前必须是高位
    expect(out).not.toMatch(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/)
    expect(Array.from(out).length).toBe(GUILD_NAME_SHOW_MAX)
  })

  it('控制符与双向符先被净化掉', () => {
    expect(guildNameForDisplay('青\u0007云‮阁')).toBe('青 云阁')
  })

  it('非字符串或净化后为空，回落到「未名帮会」', () => {
    expect(guildNameForDisplay(undefined)).toBe('未名帮会')
    expect(guildNameForDisplay(42)).toBe('未名帮会')
    expect(guildNameForDisplay('   ')).toBe('未名帮会')
  })
})
