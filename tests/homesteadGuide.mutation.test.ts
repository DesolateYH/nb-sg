import { describe, expect, it } from 'vitest'
import type { HomesteadSummary } from '../shared/homestead/summary'
import { cellToScreen, ghostColor, guidePanelRows } from '../client/ui/homesteadGuide'

const summary = (fengshui: number): HomesteadSummary => ({
  level: 1, prosperity: 0, buildings: 0, fengshui,
  comfort: { label: '尚可', charm: 0 }, bonusPermille: 1000,
  achieves: { got: 0, all: 0 },
} as unknown as HomesteadSummary)

describe('家园图元 — 变异硬化（网格坐标与颜色、风水零值）', () => {
  it('超出安全整数范围的网格坐标视为坏值归 0，不被换算成巨大的像素偏移', () => {
    expect(cellToScreen(2 ** 60, 0).x).toBe(0)
  })

  it('落点预览：可放绿、不可放红，两色不互换', () => {
    expect(ghostColor(true)).toBe(0x6fce7a)
    expect(ghostColor(false)).toBe(0xd5544c)
  })

  it('风水为 0 时仍带正号显示 +0（与加成行同一写法，零值不省号）', () => {
    const row = guidePanelRows(summary(0)).find((r) => r.label === '风水')
    expect(row!.value).toBe('+0')
  })
})
