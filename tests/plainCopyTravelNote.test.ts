import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

// 驿站页说明由 Menu.renderWaystation 拼出，node 环境无法渲染 DOM，只能检查源码里的玩家文案。
const menuSrc = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')

describe('驿站页车费说明用玩家能懂的词（Menu.renderWaystation）', () => {
  it('不再出现「定档」这个说法', () => {
    expect(menuSrc).not.toContain('定档')
  })

  it('车费说明改为「看目的地在哪一带」', () => {
    expect(menuSrc).toContain('车费看目的地在哪一带：溪谷 30、古迹 60 五铢。')
  })
})
