import { describe, expect, it } from 'vitest'
import { escapeHtml } from '../client/ui/codexPanel'

describe('escapeHtml — 变异硬化（& 必须先转义）', () => {
  it('文本里的 & 转成 &amp;，不会与后面的实体拼成另一段转义', () => {
    expect(escapeHtml('a&b')).toBe('a&amp;b')
    expect(escapeHtml('&lt;')).toBe('&amp;lt;')
  })
})
