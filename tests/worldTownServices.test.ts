import { describe, it, expect } from 'vitest'
import { townServices } from '../shared/world/towns'

describe('townServices 城镇服务清单', () => {
  it('主城有全部四类服务，哨所最少', () => {
    const capital = townServices('cun')
    const town = townServices('xigu1')
    const outpost = townServices('guji1')
    expect(capital).toContain('货郎')
    expect(capital).toContain('铁匠')
    expect(capital).toContain('悬赏')
    expect(capital).toContain('驿站')
    expect(capital.length).toBeGreaterThanOrEqual(town.length)
    expect(town.length).toBeGreaterThanOrEqual(outpost.length)
  })

  it('每座城镇的驿站服务都在（都能发车）', () => {
    for (const id of ['cun', 'xigu1', 'xigu2', 'guji1', 'guji4']) {
      expect(townServices(id)).toContain('驿站')
    }
  })

  it('每座城镇至少有一项服务', () => {
    for (const id of ['cun', 'xigu1', 'xigu2', 'xigu3', 'xigu4', 'guji1', 'guji2', 'guji3', 'guji4']) {
      expect(townServices(id).length).toBeGreaterThan(0)
    }
  })

  it('未知 id / 原型键 / 非字符串返回空数组', () => {
    expect(townServices('nope')).toEqual([])
    expect(townServices('toString')).toEqual([])
    expect(townServices('')).toEqual([])
    expect(townServices(3 as never)).toEqual([])
  })
})
