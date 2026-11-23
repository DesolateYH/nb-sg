import { describe, it, expect } from 'vitest'
import {
  gatherToolLine, masteryLine, processLine, chainLine, lifeGuideLines,
} from '../client/ui/lifeGuide'

describe('生活职业顾问文案', () => {
  it('工具行：名字/档位/门槛/期望件数都在一行', () => {
    expect(gatherToolLine('tiegao', 4)).toBe('铁镐 · 二阶 · 4 级可用 · 每次约 3 件')
    expect(gatherToolLine('tiegao', 3)).toBe('铁镐 · 二阶 · 需 4 级 · 每次约 3 件')
    expect(gatherToolLine('zhulian', 1)).toBe('竹镰 · 一阶 · 1 级可用 · 每次约 2 件')
    for (const bad of ['toString', '', null, 42] as any[]) expect(gatherToolLine(bad, 4)).toBe('')
  })

  it('专精行：等级/加成/还差多少；满级单独说', () => {
    expect(masteryLine(20)).toBe('生活专精 1 级（+0%）· 还需 20 经验')
    expect(masteryLine(40)).toBe('生活专精 2 级（+2%）· 还需 60 经验')
    expect(masteryLine(1080)).toBe('生活专精 10 级（+18%）· 已满级')
    for (const bad of [NaN, '40', null] as any[]) {
      expect(masteryLine(bad)).toContain('生活专精 1 级')
    }
  })

  it('方子行：输入→输出、工位、等级，副产品有就说', () => {
    expect(processLine('p_zhusi')).toBe(
      '竹丝：竹笋 ×3 → 竹丝 ×1 · 烹饪 · 1 级 · 副产品：竹屑（50% 几率）',
    )
    expect(processLine('p_huichunsan')).toBe('回春散：芦膏 ×2 + 竹丝 ×1 → 回春散 ×1 · 烹饪 · 5 级')
    for (const bad of ['toString', '', null, 42] as any[]) expect(processLine(bad)).toBe('')
  })

  it('链行直接复用链文案；非原料给空串', () => {
    expect(chainLine('zhusun')).toBe('竹笋 → 竹丝 → 回春散')
    expect(chainLine('chitiekuang')).toBe('赤铁矿 → 铁锭 → 玉符')
    for (const bad of ['wuzhu', 'toString', null, 42] as any[]) expect(chainLine(bad)).toBe('')
  })

  it('整页六行：工具 + 专精 + 四条链，坏工具 id 不混进空行', () => {
    const lines = lifeGuideLines('tiegao', 4, 20)
    expect(lines).toHaveLength(6)
    expect(lines[0]).toBe('铁镐 · 二阶 · 4 级可用 · 每次约 3 件')
    expect(lines[1]).toBe('生活专精 1 级（+0%）· 还需 20 经验')
    expect(lines.slice(2)).toEqual([
      '竹笋 → 竹丝 → 回春散',
      '芦根 → 芦膏 → 回春散',
      '残玉 → 玉粉 → 玉符',
      '赤铁矿 → 铁锭 → 玉符',
    ])
    expect(lifeGuideLines('toString', 1, 0)).toHaveLength(6)
    expect(lifeGuideLines('toString', 1, 0)[0]).not.toBe('')
  })
})
