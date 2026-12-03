import { describe, it, expect } from 'vitest'
import { codexEntryText } from '../client/ui/codexInfo'

describe('codexEntryText 的稀有度查表不得泄漏原型链上的值', () => {
  it.each(['toString', 'constructor', '__proto__'])(
    '稀有度为 %s 时不印出函数源码，只显示名字',
    (bad) => {
      const text = codexEntryText({ id: 'x', name: '灵犬', rarity: bad } as never, true)
      expect(text).not.toMatch(/function|=>|\[native code\]|\{/)
      expect(text).toBe('灵犬')
    },
  )

  it('合法稀有度照常显示（守门不改正常值）', () => {
    expect(codexEntryText({ id: 'x', name: '灵犬', rarity: 'epic' } as never, true)).toBe('史诗 灵犬')
  })
})
