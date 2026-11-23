import { describe, it, expect } from 'vitest'
import { sanitizeChat } from '../shared/protocol'

describe('sanitizeChat 的代理项守门', () => {
  it('孤立的低位代理项（含在开头）不会画成替换字符', () => {
    expect(sanitizeChat('\uDC00你好')).toBe('你好')
    expect(sanitizeChat('你\uDC00好')).toBe('你好')
    expect(sanitizeChat('你好\uDC00')).toBe('你好')
  })

  it('孤立的高位代理项在任意位置都被剥掉', () => {
    expect(sanitizeChat('\uD800你好')).toBe('你好')
    expect(sanitizeChat('你\uD800好')).toBe('你好')
    expect(sanitizeChat('你好\uD800')).toBe('你好')
  })

  it('成对的 emoji 逐位保留', () => {
    expect(sanitizeChat('你好😀')).toBe('你好😀')
    expect(sanitizeChat('😀😀')).toBe('😀😀')
  })

  it('截断恰好落在代理项之间时不留下半个字符', () => {
    const s = 'a'.repeat(99) + '😀'
    expect(sanitizeChat(s)).toBe('a'.repeat(99))
  })
})
