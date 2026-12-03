import { describe, it, expect } from 'vitest'
import { codexHeaderText, codexCategoryText } from '../client/ui/codexInfo'

describe('图鉴页头与分类行遇到非有限计数不得印出 NaN / Infinity', () => {
  it.each([NaN, Infinity, -Infinity])('点亮数为 %s 时按 0 显示', (bad) => {
    const text = codexHeaderText({ lit: bad, total: 29, percent: 10 } as never)
    expect(text).not.toMatch(/NaN|Infinity/)
    expect(text).toBe('图鉴 0/29 · 10%')
  })

  it('百分比为 NaN 时按 0 显示', () => {
    const text = codexHeaderText({ lit: 3, total: 29, percent: NaN } as never)
    expect(text).not.toMatch(/NaN|Infinity/)
    expect(text).toBe('图鉴 3/29 · 0%')
  })

  it('分类小计里的非有限数按 0 显示', () => {
    const text = codexCategoryText(
      { lit: 0, total: 0, byCategory: { mob: { lit: NaN, total: 5 } } } as never,
      'mob',
    )
    expect(text).not.toMatch(/NaN|Infinity/)
    expect(text).toBe('怪物 0/5')
  })

  it('合法计数照常显示（守门不改正常值）', () => {
    expect(codexHeaderText({ lit: 3, total: 29, percent: 10 } as never)).toBe('图鉴 3/29 · 10%')
    expect(codexCategoryText(
      { lit: 0, total: 0, byCategory: { mob: { lit: 2, total: 5 } } } as never,
      'mob',
    )).toBe('怪物 2/5')
  })
})
