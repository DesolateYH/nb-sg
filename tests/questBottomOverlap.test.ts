import { describe, it, expect } from 'vitest'
import {
  controlsTopOf, QUEST_MARGIN, questRect,
} from '../client/ui/questBarLayout'

describe('任务栏不压住底部触控控件', () => {
  it('安全区上沿很高时，外层 max 不能把面板又推下去压住控件', () => {
    const a = {
      viewW: 800, viewH: 800, insets: { top: 44, right: 0, bottom: 0, left: 0 },
      blockedTop: 120, bottomUsed: 700, rows: 2,
    }
    const r = questRect(a)
    const controlsTop = controlsTopOf(a)
    expect(r.y + r.h).toBeLessThanOrEqual(controlsTop - QUEST_MARGIN)
  })

  it('空间充足时排版不变', () => {
    const a = {
      viewW: 1280, viewH: 720, insets: { top: 0, right: 0, bottom: 0, left: 0 },
      blockedTop: 100, bottomUsed: null, rows: 2,
    }
    const r = questRect(a)
    expect(r.y).toBe(100 + QUEST_MARGIN)
    expect(r.y + r.h).toBeLessThanOrEqual(controlsTopOf(a) - QUEST_MARGIN)
  })
})
