import { describe, expect, it } from 'vitest'
import { cleanPetNick } from '../shared/petNick'
import { PET_IDS } from '../shared/pet'

describe('petNick 变异硬化：不可见格式字符的区间端点', () => {
  it('零宽、双向嵌入/覆盖、双向隔离的区间端点字符都被剔除', () => {
    // 依次是 U+200F（零宽区间末端）、U+202A（双向嵌入区间起点）、U+2069（双向隔离区间末端）
    const raw = `a${String.fromCharCode(0x200f)}b${String.fromCharCode(0x202a)}c${String.fromCharCode(0x2069)}d`
    expect(cleanPetNick(raw, PET_IDS[0])).toBe('abcd')
  })
})
