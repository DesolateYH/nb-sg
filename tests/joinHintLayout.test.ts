import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const html = readFileSync(
  fileURLToPath(new URL('../client/index.html', import.meta.url)),
  'utf8',
)

/** 取出 `#hint { ... }` 这一条规则的声明体 */
function hintRule(): string {
  const m = html.match(/#hint \{([^}]*)\}/)
  expect(m, '没在 index.html 里找到 #hint 规则').not.toBeNull()
  return m![1]
}

/**
 * 入场页底部的操作说明是一段宽文字。截图里它的两行几乎顶到画布左右缘
 * （1280 宽时第二行从 x=5 起、800 宽时贴到 x=12），而且 CJK 会在
 * 「全屏地 / 图」中间断开。两条规则各守一个症状：
 * - 宽度上限要给左右各留一截，让整块说明不贴边；
 * - keep-all 不让中文词在中间断行。
 */
describe('入场页操作说明的排版', () => {
  it('宽度有上限且左右各留白（不超出画布，不贴边）', () => {
    expect(hintRule()).toMatch(/max-width:\s*calc\(100vw\s*-\s*\d+px\)/)
  })

  it('中文不在词中间断行（keep-all）', () => {
    expect(hintRule()).toMatch(/word-break:\s*keep-all/)
  })
})
