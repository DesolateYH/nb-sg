import { describe, expect, it } from 'vitest'
import { defaultBlockedTop, questRect } from '../client/ui/questBarLayout'
import { NO_INSETS } from '../client/ui/safeArea'

const base = { viewW: 1280, viewH: 720, insets: NO_INSETS, bottomUsed: null, rows: 2 }

describe('questRect 对非有限的上方底边、底部占用与安全区按缺省处理', () => {
  it('上方底边为 NaN 时与底边 0 的排版一致，不把 NaN 漏进 y', () => {
    expect(questRect({ ...base, blockedTop: NaN })).toEqual(questRect({ ...base, blockedTop: 0 }))
  })

  it('底部占用为 NaN 时退回桌面端（按技能栏算），与 null 一致', () => {
    const blockedTop = defaultBlockedTop()
    expect(questRect({ ...base, blockedTop, bottomUsed: NaN }))
      .toEqual(questRect({ ...base, blockedTop, bottomUsed: null }))
  })

  it('安全区上缘为 NaN 时按 0 处理，与 top=0 一致', () => {
    const zeroTop = { top: 0, right: 0, bottom: 0, left: 0 }
    const nanTop = { top: NaN, right: 0, bottom: 0, left: 0 }
    expect(questRect({ ...base, blockedTop: 100, insets: nanTop }))
      .toEqual(questRect({ ...base, blockedTop: 100, insets: zeroTop }))
  })
})
