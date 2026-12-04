import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

// 角色页说明由 Menu.renderChar 拼出，node 环境无法渲染 DOM，只能检查源码里的玩家文案。
const menuSrc = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')

describe('角色页移速说明用玩家能懂的词（Menu.renderChar）', () => {
  it('不再出现「由属性驱动」这个程序式说法', () => {
    expect(menuSrc).not.toContain('不由属性驱动')
  })

  it('移速说明改为「不由属性决定」', () => {
    expect(menuSrc).toContain('这两项来自职业，不由属性决定<br />')
  })
})
