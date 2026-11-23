import { describe, expect, it } from 'vitest'
import { bagFillState, inventorySummary } from '../client/ui/bagInfo'
import { INVENTORY_SLOTS } from '../shared/constants'

/**
 * 背包的满包预警。占用摘要有数，但没有「满了」这个状态 —— 玩家得等到
 * 东西掉在地上收不进来（服务端拒绝）才知道。把这件事提前到背包页那一眼。
 */

const sum = (used: number) => ({ ...inventorySummary([], 1), used, total: INVENTORY_SLOTS })

describe('bagFillState', () => {
  it('满包时给出「捡不进来」的警告', () => {
    const s = bagFillState(sum(INVENTORY_SLOTS))
    expect(s.fill).toBe('full')
    expect(s.text).toContain('满了')
  })

  it('只剩两格时给出快满预警，并报剩余格数', () => {
    const s = bagFillState(sum(INVENTORY_SLOTS - 2))
    expect(s.fill).toBe('nearly')
    expect(s.text).toContain('只剩 2 格')
  })

  it('还有三格以上时不打扰', () => {
    const s = bagFillState(sum(INVENTORY_SLOTS - 3))
    expect(s.fill).toBe('ok')
    expect(s.text).toBe('')
  })

  it('坏读数退化成不警告，不产出 NaN 文本', () => {
    expect(bagFillState({ ...sum(0), total: 0 }).fill).toBe('ok')
    expect(bagFillState({ ...sum(0), used: NaN }).text).toBe('')
  })
})
