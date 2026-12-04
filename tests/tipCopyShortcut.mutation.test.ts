import { describe, expect, it } from 'vitest'
import { shortcutTip } from '../client/ui/tipCopyShortcut'

/** 变异硬化：动作不是字符串（数字、undefined）时整条返回空串，不能抛错。 */
describe('shortcutTip 变异硬化', () => {
  it('动作不是字符串时返回空串，不抛错也不拼出方括号', () => {
    expect(shortcutTip(['Q'], 42 as unknown as string)).toBe('')
    expect(shortcutTip(['Q'], undefined as unknown as string)).toBe('')
    expect(shortcutTip([], null as unknown as string)).toBe('')
  })
})
