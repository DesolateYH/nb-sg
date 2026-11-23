import { describe, it, expect } from 'vitest'
import { CODEX_ENTRIES, codexEntryOf } from '../shared/codexIndex'
import { codexProgress } from '../shared/codexProgress'
import {
  codexPanelRows, codexPanelHtml, escapeHtml,
} from '../client/ui/codexPanel'

const p = codexProgress(null)
const withOne = codexProgress(null)

describe('图鉴面板行', () => {
  it('29 行与索引一一对应，id 唯一，默认全未点亮', () => {
    const rows = codexPanelRows(p)
    expect(rows.length).toBe(CODEX_ENTRIES.length)
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length)
    expect(rows[0].id).toBe(CODEX_ENTRIES[0].id)
    expect(rows.every((r) => r.lit === false)).toBe(true)
  })

  it('点亮集合决定 lit 标记，文本按点亮态藏名', () => {
    const lit = codexProgress(null)
    ;(lit as { litIds: string[] }).litIds = ['mob:zhuyeqing']
    const rows = codexPanelRows(lit)
    const row = rows.find((r) => r.id === 'mob:zhuyeqing')!
    expect(row.lit).toBe(true)
    expect(row.text).toContain('竹叶青')
    expect(rows.find((r) => r.id === 'mob:elite')!.text).toContain('？？？')
    expect(withOne.litIds).toEqual([])
  })

  it('按分类过滤，非法分类返回全部', () => {
    expect(codexPanelRows(p, 'mob').length).toBe(CODEX_ENTRIES.filter((e) => e.category === 'mob').length)
    expect(codexPanelRows(p, 'landmark').length).toBe(9)
    expect(codexPanelRows(p, 'bogus' as never).length).toBe(CODEX_ENTRIES.length)
  })

  it('HTML 转义挡住注入，坏输入给空串', () => {
    expect(escapeHtml('<img src=x onerror="alert(1)">')).toBe(
      '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;',
    )
    expect(escapeHtml(null as never)).toBe('')
  })

  it('HTML 带 data-id/data-rarity 与点亮 class，坏进度也渲染全部行', () => {
    const html = codexPanelHtml(p)
    const e = codexEntryOf('mob:elite')!
    expect(html).toContain(`data-id="${e.id}"`)
    expect(html).toContain(`data-rarity="${e.rarity}"`)
    expect(html).toContain('class="codex-entry')
    expect(html).not.toContain('codex-entry lit')
    expect(codexPanelHtml(null).match(/class="codex-entry/g)!.length).toBe(CODEX_ENTRIES.length)
  })
})
