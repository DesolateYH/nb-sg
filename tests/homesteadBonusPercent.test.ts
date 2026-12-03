import { describe, it, expect } from 'vitest'
import { homesteadGuideLines } from '../shared/homestead/summary'
import { guidePanelRows } from '../client/ui/homesteadGuide'

// bonusPermille 是千分比：1000 为无加成。产出加成是加法（每 100‰ 多 1 个），
// 所以文案显示「+200‰」这个原始量，而不是换算成 %。
function summaryWith(bonusPermille: number) {
  return {
    level: 2, prosperity: 10, buildings: 3, fengshui: 5,
    comfort: { label: '雅致', charm: 4 }, bonusPermille,
    production: [], achieves: { got: 1, all: 9 },
  } as never
}

describe('家园产出加成的文案用 ‰ 显示（加法口径，不是百分比）', () => {
  it('shared 引导文案：1200‰ 显示为 +200‰，不换算成 %', () => {
    const lines = homesteadGuideLines(summaryWith(1200))
    expect(lines.join('\n')).toContain('产出加成 +200‰')
    expect(lines.join('\n')).not.toMatch(/产出加成 [+-]?\d+%/)
  })

  it('client 面板行：1200‰ 显示为 +200‰', () => {
    const row = guidePanelRows(summaryWith(1200)).find((r) => r.label === '产出加成')
    expect(row?.value).toBe('+200‰')
  })

  it('低于基准时显示负号：800‰ 为 -200‰', () => {
    const row = guidePanelRows(summaryWith(800)).find((r) => r.label === '产出加成')
    expect(row?.value).toBe('-200‰')
  })

  it('基准 1000‰ 显示 +0‰', () => {
    const row = guidePanelRows(summaryWith(1000)).find((r) => r.label === '产出加成')
    expect(row?.value).toBe('+0‰')
  })
})
