import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  MENU_OPEN_MS, menuOpenToken, menuOpenTransform,
} from '../client/ui/menuOpenMotion'

/** 菜单打开的入场过渡：纯数据位移/透明度与 CSS 令牌；参数 demo 自创。 */
describe('menuOpenTransform', () => {
  it('从上方 12px、透明 0 滑到原位、不透明 1', () => {
    const a = menuOpenTransform(0)
    expect(a.translateY).toBeCloseTo(-12, 6)
    expect(a.alpha).toBe(0)
    const b = menuOpenTransform(MENU_OPEN_MS)
    expect(b.translateY).toBe(0)
    expect(b.alpha).toBe(1)
  })

  it('单调收敛，超出时长保持终点，不回弹', () => {
    const ys = [0, 0.25, 0.5, 1, 3].map((p) => menuOpenTransform(p * MENU_OPEN_MS).translateY)
    for (let i = 1; i < ys.length; i++) expect(ys[i]).toBeGreaterThanOrEqual(ys[i - 1])
    expect(ys[4]).toBe(0)
  })

  it('坏输入退化为稳定可见的原位值，不产 NaN', () => {
    for (const t of [NaN, Infinity, -Infinity, -5]) {
      const m = menuOpenTransform(t)
      expect(Number.isFinite(m.translateY)).toBe(true)
      expect(Number.isFinite(m.alpha)).toBe(true)
      expect(m.alpha).toBeGreaterThanOrEqual(0)
      expect(m.alpha).toBeLessThanOrEqual(1)
    }
  })
})

describe('menuOpenToken', () => {
  it('每次打开在 a/b 之间翻转，确保 CSS 动画重放', () => {
    expect(menuOpenToken(null)).toBe('open-a')
    expect(menuOpenToken('open-a')).toBe('open-b')
    expect(menuOpenToken('open-b')).toBe('open-a')
    expect(menuOpenToken('none')).toBe('open-a')
  })
})

describe('CSS 与纯函数保持一致', () => {
  it('index.html 的菜单入场时长等于 MENU_OPEN_MS', () => {
    const html = readFileSync(new URL('../client/index.html', import.meta.url), 'utf8')
    expect(html).toContain(`animation: menuOpenA ${MENU_OPEN_MS}ms`)
    expect(html).toContain(`animation: menuOpenB ${MENU_OPEN_MS}ms`)
  })
})
