import { describe, it, expect } from 'vitest'
import { sanitizeChat } from '../shared/protocol'
import { CHAT_MAX_LEN } from '../shared/constants'

describe('sanitizeChat 的 UTF-16 截断边界', () => {
  it('截在 emoji 中间时不留下孤立的高代理项', () => {
    const out = sanitizeChat('啊'.repeat(99) + '😀')
    expect(out).toHaveLength(CHAT_MAX_LEN - 1)
    expect(out).not.toMatch(/[\uD800-\uDBFF]$/)
    expect(out).not.toMatch(/[\uDC00-\uDFFF]$/)
  })

  it('正常长度与正常 emoji 不受影响', () => {
    const s = '你好😀世界'
    expect(sanitizeChat(s)).toBe(s)
    expect(sanitizeChat('啊'.repeat(CHAT_MAX_LEN))).toHaveLength(CHAT_MAX_LEN)
  })

  it('控制字符与双向控制字符仍被剥掉，末尾不因剥离留下半个字符', () => {
    const out = sanitizeChat('啊'.repeat(98) + '😀\u202e')
    expect(out.endsWith('😀')).toBe(true)
  })
})
