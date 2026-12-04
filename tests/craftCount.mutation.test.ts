import { describe, expect, it } from 'vitest'
import type { InventorySlot } from '../shared/types'
import type { Recipe } from '../shared/craft'
import { countOfItem, craftBoardRows, craftCountBoard, recipeCounts } from '../client/ui/craftCount'

const slot = (itemId: string, count: number) => ({ itemId, count }) as unknown as InventorySlot

describe('打造材料计数 — 变异硬化（封顶与缺口不为负）', () => {
  it('同类格子相加超过安全整数时封顶，不冒出非安全整数的数量', () => {
    const inv = [slot('ore', Number.MAX_SAFE_INTEGER), slot('ore', Number.MAX_SAFE_INTEGER)]
    expect(countOfItem(inv, 'ore')).toBe(Number.MAX_SAFE_INTEGER)
  })

  it('现有件数多于需要时，单行缺口为 0（不出现负缺口）', () => {
    const recipe = { out: 'x', level: 1, wuzhu: 0, costs: [{ itemId: 'ore', count: 1 }] } as unknown as Recipe
    const [row] = recipeCounts(recipe, [slot('ore', 5)])
    expect(row!.short).toBe(0)
  })

  it('页头四格的 tone 分别是 good / warn / bad / bad，颜色语义不串', () => {
    const board = craftCountBoard([], 0, 1, false)
    expect(craftBoardRows(board).map((r) => r.tone)).toEqual(['good', 'warn', 'bad', 'bad'])
  })
})
