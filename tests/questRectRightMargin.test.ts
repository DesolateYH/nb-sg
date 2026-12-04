import { describe, expect, it } from 'vitest'
import { QUEST_MARGIN, questRect } from '../client/ui/questBarLayout'
import { NO_INSETS } from '../client/ui/safeArea'

const base = { viewH: 720, insets: NO_INSETS, blockedTop: 100, bottomUsed: null, rows: 1 }

describe('questRect 左右留白对称：右缘离安全区右缘同样留 QUEST_MARGIN', () => {
  it('窄屏（宽度未触顶）时右缘与左缘留白相同', () => {
    const r = questRect({ ...base, viewW: 200 })
    expect(r.x).toBe(QUEST_MARGIN)
    expect(r.x + r.w).toBe(200 - QUEST_MARGIN)
  })

  it('两侧都有安全区时，右缘仍离安全区右缘留 QUEST_MARGIN', () => {
    const insets = { top: 0, right: 47, bottom: 0, left: 47 }
    const r = questRect({ ...base, viewW: 320, insets })
    expect(r.x + r.w).toBe(320 - 47 - QUEST_MARGIN)
  })
})
