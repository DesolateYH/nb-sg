import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

// 货郎页说明由 Menu.renderShop 拼出，node 环境无法渲染 DOM，只能检查源码里的玩家文案。
const menuSrc = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')

describe('货郎页价钱说明用玩家能懂的词（Menu.renderShop）', () => {
  it('不再出现「期望收益」「demo」这两个统计或开发用语', () => {
    expect(menuSrc).not.toContain('期望收益')
    expect(menuSrc).not.toContain('demo')
  })

  it('价钱说明改为「本作自己定的」「平均能得」', () => {
    expect(menuSrc).toContain('价钱是本作自己定的：一只竹叶青平均能得约 25 五铢，')
  })
})
