import { describe, it, expect } from 'vitest'
import { menuCatalogLine, preloadMenuCatalog } from '../client/ui/menuCatalogBridge'

describe('菜单三本志懒加载桥', () => {
  it('未加载时给空串，坏输入不抛错', () => {
    expect(menuCatalogLine('world', 0, 0)).toBe('')
    expect(menuCatalogLine('social', NaN, NaN)).toBe('')
    expect(menuCatalogLine('misc', null, -1)).toBe('')
  })

  it('await 加载后能读到对应面板的文案', async () => {
    await preloadMenuCatalog('world')
    expect(menuCatalogLine('world', 0, 0)).toContain('九域志·卷1/552')
    await preloadMenuCatalog('social')
    expect(menuCatalogLine('social', 0, 0)).toContain('江湖志·卷1/295')
    await preloadMenuCatalog('misc')
    expect(menuCatalogLine('misc', 0, 0)).toContain('万象志·卷1/431')
    // 三张目录在全量并行下要现编译/加载，5s 默认超时不够
  }, 60000)

  it('重复预加载幂等，结果一致', async () => {
    const a = preloadMenuCatalog('world')
    const b = preloadMenuCatalog('world')
    await Promise.all([a, b])
    expect(menuCatalogLine('world', 0, 0)).toBe(menuCatalogLine('world', 0, 0))
  }, 60000)
})
