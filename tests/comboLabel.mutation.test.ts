import { describe, expect, it } from 'vitest'
import { COMBO_WINDOW_S } from '../shared/combo'
import { comboStatusLine } from '../shared/comboLabel'

describe('连击读数变异硬化：窗口恰好走完的边界', () => {
  it('窗口刚好剩 0 秒时连击仍有效，不提前判为已断', () => {
    const state = { count: 2, lastAt: 0, lastSlot: -1 } as never
    const line = comboStatusLine(state, COMBO_WINDOW_S)
    expect(line).not.toBe('连击已断')
    expect(line).toContain('连击 2')
  })
})
