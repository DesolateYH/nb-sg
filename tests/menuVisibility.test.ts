import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { catalogEntryVisible, visibleCatalogNames } from '../client/ui/menuVisibility'

const menuSrc = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')

describe('menuVisibility — 菜单里三本志的可见入口', () => {
  it('万象志 / 江湖志 / 九域志 都不在可见列表中', () => {
    const names = visibleCatalogNames()
    expect(names).not.toContain('万象志')
    expect(names).not.toContain('江湖志')
    expect(names).not.toContain('九域志')
  })

  it('三种分类的入口都判为不可见', () => {
    expect(catalogEntryVisible('world')).toBe(false)
    expect(catalogEntryVisible('social')).toBe(false)
    expect(catalogEntryVisible('misc')).toBe(false)
  })

  it('Menu 的三处志读数都经过同一个可见判断，不再无条件渲染', () => {
    expect(menuSrc).toMatch(/catalogEntryVisible\('social'\)[\s\S]{0,120}menuCatalogLine\('social'/)
    expect(menuSrc).toMatch(/catalogEntryVisible\('misc'\)[\s\S]{0,120}menuCatalogLine\('misc'/)
    expect(menuSrc).toMatch(/catalogEntryVisible\('world'\)[\s\S]{0,120}menuCatalogLine\('world'/)
  })

  it('入口隐藏后不再预加载三本志的 chunk', () => {
    expect(menuSrc).toContain('if (catalogEntryVisible(kind)) void preloadMenuCatalog(kind)')
  })
})
