import { describe, expect, it } from 'vitest'
import { keyLabel } from '../client/ui/keyHints'

/**
 * KeyboardEvent.code → 显示名。导出的格式化函数被新 UI 传入坏 code 时
 * （非字符串），code.startsWith 会抛。退化成空串，不打断渲染。
 */

describe('keyLabel 坏输入守门', () => {
  it('正常 code 的映射不变', () => {
    expect(keyLabel('Digit3')).toBe('3')
    expect(keyLabel('KeyQ')).toBe('Q')
    expect(keyLabel('Escape')).toBe('Esc')
    expect(keyLabel('Space')).toBe('Space')
  })

  it('非字符串不抛，退化成空串', () => {
    expect(keyLabel(null as never)).toBe('')
    expect(keyLabel(undefined as never)).toBe('')
    expect(keyLabel(123 as never)).toBe('')
  })
})
