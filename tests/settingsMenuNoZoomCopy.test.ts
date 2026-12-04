import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

// 设置页说明由 Menu.renderSys 拼出，node 环境无法渲染 DOM，只能检查源码接线。
const menuSrc = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')

describe('设置页「没有画面缩放」说明（Menu.renderSys 接线）', () => {
  it('不再把开发排期措辞写进玩家可见的设置页', () => {
    expect(menuSrc).not.toMatch(/要修得|另一轮的工作量|单独一台摄像机/)
  })

  it('说明改由 noZoomNote 提供，不在 Menu 里内联旧文字', () => {
    expect(menuSrc).toContain('noZoomNote()')
    expect(menuSrc).not.toContain('没有「画面缩放」')
  })
})
