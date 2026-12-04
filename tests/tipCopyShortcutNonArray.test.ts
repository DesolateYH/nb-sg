import { describe, it, expect } from 'vitest'
import { joinKeyHints, shortcutTip } from '../client/ui/tipCopyShortcut'

describe('shortcutTip / joinKeyHints 非数组键位输入退化为无键，不抛错', () => {
  it('keys 为 undefined 时 shortcutTip 只返回动作，不抛 TypeError', () => {
    expect(() => shortcutTip(undefined as unknown as string[], '普攻')).not.toThrow()
    expect(shortcutTip(undefined as unknown as string[], '普攻')).toBe('普攻')
  })

  it('keys 为 null、字符串、对象时同样退化', () => {
    expect(shortcutTip(null as unknown as string[], '普攻')).toBe('普攻')
    expect(shortcutTip('1' as unknown as string[], '普攻')).toBe('普攻')
    expect(shortcutTip({} as unknown as string[], '普攻')).toBe('普攻')
  })

  it('joinKeyHints 对非数组返回空串', () => {
    expect(joinKeyHints(undefined as unknown as string[])).toBe('')
    expect(joinKeyHints(null as unknown as string[])).toBe('')
  })

  it('数组输入的既有行为不变', () => {
    expect(shortcutTip(['右键'], '普攻')).toBe('[右键] 普攻')
    expect(shortcutTip(['1', '2'], '技能')).toBe('[1 / 2] 技能')
  })
})
