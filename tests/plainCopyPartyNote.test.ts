import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

// 组队页说明由 Menu.renderParty 拼出，node 环境无法渲染 DOM，只能检查源码里的玩家文案。
const menuSrc = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')

describe('组队页说明用玩家能懂的词（Menu.renderParty）', () => {
  it('不再出现「分账」「连接级」这两个程序或财务用语', () => {
    expect(menuSrc).not.toContain('分账')
    expect(menuSrc).not.toContain('连接级')
  })

  it('经验说明改为「总量分配」', () => {
    expect(menuSrc).toContain('倍总量分配；')
  })

  it('存档说明改为「成员只在这一次连接里有效」', () => {
    expect(menuSrc).toContain('成员只在这一次连接里有效，断线重连后要重新组。')
  })
})
