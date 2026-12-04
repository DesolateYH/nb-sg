import { describe, it, expect } from 'vitest'
import { codexEntryOf } from '../shared/codexIndex'
import { codexProgress, type CodexInput } from '../shared/codexProgress'
import { emptyStats } from '../shared/stats'
import { emptyEquipped } from '../shared/equip'
import {
  CODEX_RARITY_LABEL, CODEX_CATEGORY_LABEL, codexHeaderText, codexCategoryText,
  codexEntryText, codexRewardLine, codexPanelLines,
} from '../client/ui/codexInfo'

function input(over: Partial<CodexInput> = {}): CodexInput {
  return {
    level: 1, stats: emptyStats(), inventory: [], equipped: emptyEquipped(),
    visited: ['cun'], ...over,
  }
}
const p = codexProgress(input())

describe('图鉴面板文案', () => {
  it('稀有度与分类标签齐全', () => {
    expect(CODEX_RARITY_LABEL).toEqual({ common: '普通', rare: '稀有', epic: '史诗', legend: '传说' })
    expect(CODEX_CATEGORY_LABEL).toEqual({ mob: '怪物', equip: '装备', gather: '采集', landmark: '地标' })
  })

  it('标题行与分类行按进度填数字', () => {
    expect(codexHeaderText(p)).toBe(`图鉴 ${p.lit}/${p.total} · ${p.percent}%`)
    expect(codexCategoryText(p, 'landmark')).toBe(`地标 ${p.byCategory.landmark.lit}/${p.byCategory.landmark.total}`)
    expect(codexHeaderText(null)).toBe('图鉴 0/0 · 0%')
  })

  it('未点亮时藏起名字，点亮时才显示，两态都带稀有度', () => {
    const e = codexEntryOf('mob:elite')!
    const lit = codexEntryText(e, true)
    const dark = codexEntryText(e, false)
    expect(lit).toContain('守关精英')
    expect(lit).toContain('传说')
    expect(dark).not.toContain('守关精英')
    expect(dark).toContain('？？？')
    expect(dark).toContain('传说')
    expect(codexEntryText(null, true)).toBe('')
  })

  it('奖励行给出已达标档与下一档还差几条', () => {
    const line = codexRewardLine(codexProgress(input()))
    expect(line).toContain('奖励 0/5')
    expect(line).toContain('还差 4')
    expect(line).toContain('下一个奖励要 ')
    expect(line).not.toContain('下一档')
    expect(codexRewardLine(null)).toContain('0/5')
  })

  it('面板六行：标题 + 四类 + 奖励，坏进度也给出同样行数', () => {
    const lines = codexPanelLines(p)
    expect(lines.length).toBe(6)
    expect(lines[0]).toBe(codexHeaderText(p))
    expect(lines[1]).toBe(codexCategoryText(p, 'mob'))
    expect(codexPanelLines(null).length).toBe(6)
  })
})
