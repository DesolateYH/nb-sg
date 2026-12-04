import { describe, it, expect } from 'vitest'
import { TIP_LINE, TIP_LINE_H, PANEL, overlaps, type Rect } from '../client/ui/hudLayout'
import { NO_INSETS, type Insets } from '../client/ui/safeArea'
import { defaultBlockedTop, questRect } from '../client/ui/questBarLayout'

/**
 * 截图里悬赏追踪条（DOM 覆盖层）压住了新手小贴士的下半截：贴士画在 Phaser
 * 画布上，y = TIP_LINE.y；追踪条的上沿却取的是蓄气条底边 + 10，落在贴士
 * 行的中间。这一组断言：桌面端追踪条必须落在贴士那一行**之下**。
 */

/** 贴士那一行在屏幕上的矩形（宽度取左上面板的宽，覆盖整句提示） */
function tipBand(i: Insets): Rect {
  return { x: TIP_LINE.x + i.left, y: TIP_LINE.y + i.top, w: PANEL.w, h: TIP_LINE_H }
}

describe('桌面端追踪条不压新手小贴士', () => {
  const shapes: Insets[] = [
    NO_INSETS,
    { top: 0, right: 0, bottom: 0, left: 0 },
    { top: 20, right: 0, bottom: 0, left: 0 },
    { top: 12, right: 24, bottom: 0, left: 16 },
  ]

  for (const insets of shapes) {
    it(`insets=${JSON.stringify(insets)}：追踪条与贴士行不重叠（一行与三行都要）`, () => {
      for (const rows of [1, 2, 3]) {
        const card = questRect({
          viewW: 1280, viewH: 720, insets, bottomUsed: null, rows,
          blockedTop: defaultBlockedTop(insets),
        })
        expect(overlaps(card, tipBand(insets))).toBe(false)
      }
    })
  }

  it('追踪条的上沿在贴士行底边之下（留出 QUEST_MARGIN 的间距）', () => {
    const i = NO_INSETS
    const tipBottom = tipBand(i).y + TIP_LINE_H
    expect(defaultBlockedTop(i)).toBeGreaterThanOrEqual(tipBottom)
  })
})
