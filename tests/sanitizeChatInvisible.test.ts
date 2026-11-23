import { describe, it, expect } from 'vitest'
import { sanitizeChat } from '../shared/protocol'

describe('sanitizeChat 剥掉不可见字符', () => {
  it('零宽空格不留在聊天文本里', () => {
    expect(sanitizeChat('你\u200B好')).toBe('你好')
    expect(sanitizeChat('你\u200b\u200b好')).toBe('你好')
  })

  it('C1 控制字符也当作空白处理', () => {
    expect(sanitizeChat('你\u0085好')).toBe('你 好')
    expect(sanitizeChat('你\u009f好')).toBe('你 好')
  })

  it('正常的波斯语组词字符 ZWNJ/ZWJ 仍保留', () => {
    expect(sanitizeChat('بین\u200cمللی')).toContain('\u200c')
  })
})
