import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

const menu = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')
const html = readFileSync(new URL('../client/index.html', import.meta.url), 'utf8')
const scene = readFileSync(new URL('../client/scenes/GameScene.ts', import.meta.url), 'utf8')

describe('家园页接线', () => {
  it('菜单有家园页签与渲染入口', () => {
    expect(html).toContain('data-tab="home"')
    expect(menu).toContain("'home'")
    expect(menu).toContain('this.renderHome(v)')
  })

  it('四个动作各有按钮与协议消息', () => {
    expect(menu).toContain('data-hs-build')
    expect(menu).toContain("t: 'homesteadPlace'")
    expect(menu).toContain('data-hs-up')
    expect(menu).toContain("t: 'homesteadUpgrade'")
    expect(menu).toContain('data-hs-rm')
    expect(menu).toContain("t: 'homesteadRemove'")
    expect(menu).toContain('data-hs-expand')
    expect(menu).toContain("t: 'homesteadExpand'")
  })

  it('视野里拿到的是快照里的家园布局', () => {
    expect(menu).toContain('homestead: HomesteadLayout')
    expect(scene).toContain('homestead: this.lastSelf.homestead')
  })
})
