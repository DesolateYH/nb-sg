import { describe, it, expect } from 'vitest'
import { joinKeyHints, shortcutTip } from '../client/ui/tipCopyShortcut'

describe('joinKeyHints（同一动作的多个键位）', () => {
  it('多个键用 " / " 连起来', () => {
    expect(joinKeyHints(['1', '2'])).toBe('1 / 2')
  })

  it('空白、空串、非字符串跳过，重复的键只留一个', () => {
    expect(joinKeyHints(['Q', '', '  ', 'Q', 'E'])).toBe('Q / E')
    expect(joinKeyHints([null as unknown as string, 'R', 3 as unknown as string])).toBe('R')
  })

  it('没有任何可用键时返回空串', () => {
    expect(joinKeyHints([])).toBe('')
  })
})

describe('shortcutTip（快捷键提示拼装）', () => {
  it('单键写成 [键] 动作，与普攻行的 [右键] 写法一致', () => {
    expect(shortcutTip(['右键'], '普攻')).toBe('[右键] 普攻')
  })

  it('多键合并在同一个方括号里', () => {
    expect(shortcutTip(['1', '2'], '使用')).toBe('[1 / 2] 使用')
  })

  it('没有键位时只剩动作，不印空方括号', () => {
    expect(shortcutTip([], '使用')).toBe('使用')
  })

  it('动作为空白时整条返回空串', () => {
    expect(shortcutTip(['1'], '  ')).toBe('')
  })
})
