import { describe, it, expect } from 'vitest'
import { CODEX_ENTRIES } from '../shared/codexIndex'
import { emptyStats } from '../shared/stats'
import { emptyEquipped } from '../shared/equip'
import type { CodexInput } from '../shared/codexProgress'
import { codexSummaryLines, codexShareText } from '../shared/codexSummary'

function input(over: Partial<CodexInput> = {}): CodexInput {
  return {
    level: 1, stats: emptyStats(), inventory: [], equipped: emptyEquipped(),
    visited: ['cun'], ...over,
  }
}

describe('图鉴总结', () => {
  it('八行：总览 + 四类 + 套装 + 奖励 + 下一目标', () => {
    const lines = codexSummaryLines(input())
    expect(lines.length).toBe(8)
    expect(lines.map((l) => l.label)).toEqual([
      '图鉴', '怪物', '装备', '采集', '地标', '套装', '奖励', '下一目标',
    ])
    expect(lines[0].value).toBe(`1/${CODEX_ENTRIES.length}`)
    expect(lines[7].value).toBe('竹叶青')
  })

  it('全点亮时下一目标写「—」，套装与奖励给出完成数', () => {
    const all = input({
      stats: { ...emptyStats(), kills: 1000, elites: 100 },
      inventory: (['tiejian', 'taomuzhang', 'jingtiedao', 'xuanyuzhang', 'bujia', 'pijia',
        'yupei', 'huyufu', 'chitiezhongjian', 'canyufuzhang', 'xuanshihuxin',
        'zhusun', 'lugen', 'canyu', 'chitiekuang'] as const).map((itemId) => ({ itemId, count: 1 })),
      visited: CODEX_ENTRIES.filter((e) => e.category === 'landmark').map((e) => e.sourceId),
    })
    const lines = codexSummaryLines(all)
    expect(lines[0].value).toBe(`${CODEX_ENTRIES.length}/${CODEX_ENTRIES.length}`)
    expect(lines[7].value).toBe('—')
    expect(lines[5].value).toContain('/6')
    expect(lines[6].value).toContain('/5')
  })

  it('分享文案把每行拼起来，不出现 NaN / undefined', () => {
    const text = codexShareText(input())
    expect(text).toContain('图鉴')
    expect(text).toContain('竹叶青')
    expect(text).not.toContain('NaN')
    expect(text).not.toContain('undefined')
  })

  it('坏输入全灭不抛：null / 缺 stats / 数组背包', () => {
    const bad = codexSummaryLines(null)
    expect(bad.length).toBe(8)
    expect(bad[0].value).toBe(`0/${CODEX_ENTRIES.length}`)
    expect(codexSummaryLines({ level: 1 } as never).length).toBe(8)
    expect(codexSummaryLines(input({ inventory: [] as never })).length).toBe(8)
    expect(codexShareText(null)).not.toContain('NaN')
  })
})
