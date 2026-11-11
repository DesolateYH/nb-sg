import { describe, it, expect } from 'vitest'
import {
  QUEST_MARGIN, QUEST_MIN_RENDER_W, QUEST_PAD, QUEST_ROW_H,
  controlsTopOf, defaultBlockedTop, questFits, questInnerPad, questRect,
} from '../client/ui/questBarLayout'
import {
  CAST, HP, PANEL, SKILL_BAR_BOTTOM, contains, minimapRect, overlaps, type Rect,
} from '../client/ui/hudLayout'
import { SLOT_H } from '../client/render/skillBar'
import { MIN_HIT, touchLayout } from '../client/ui/touchLayout'
import { NO_INSETS, insetRect, type Insets } from '../client/ui/safeArea'

/**
 * 追踪条是**常驻**的，压住任何一块既有 UI 都是实打实的功能损失：压住血条看不见
 * 自己还剩多少，压住技能格按下去是追踪条而不是招式。所以这一整个文件只做一件
 * 事 —— 拿既有排版的出处（hudLayout 的面板与技能栏、touchLayout 的按钮与摇杆）
 * 当判据，断言那个矩形落在谁都不占的地方。
 */

/** 面板与蓄气条在屏幕上的实际位置 = 排版坐标 + 安全区偏移（见 Hud.layout） */
function shift(r: Rect, i: Insets): Rect {
  return { x: r.x + i.left, y: r.y + i.top, w: r.w, h: r.h }
}

/**
 * 桌面端底部那一条技能栏。**按整屏宽算**，比真实的居中那几格更严 ——
 * 窄窗口下技能栏本来就会撑到接近整屏宽（七格 464 px）。
 */
function skillBarBand(viewW: number, viewH: number, i: Insets): Rect {
  return {
    x: 0,
    y: viewH - i.bottom - SKILL_BAR_BOTTOM - SLOT_H,
    w: viewW,
    h: SLOT_H,
  }
}

/** 触屏控件（摇杆 + 每颗按钮）的外接方框，连命中框的余量一起算进去 */
function touchBoxes(viewW: number, viewH: number, slots: number, i: Insets): Rect[] {
  const l = touchLayout(viewW, viewH, slots, i)
  const box = (x: number, y: number, r: number): Rect => (
    { x: x - r, y: y - r, w: r * 2, h: r * 2 }
  )
  return [
    box(l.stick.x, l.stick.y, l.stick.r),
    ...l.buttons.map((b) => box(b.x, b.y, Math.max(b.r, MIN_HIT / 2))),
  ]
}

/** 触屏端的 bottomUsed，算法与 GameScene 的那个 getter 一致 */
function bottomUsedOf(viewW: number, viewH: number, slots: number, i: Insets): number {
  const l = touchLayout(viewW, viewH, slots, i)
  const top = Math.min(l.stick.y - l.stick.r, ...l.buttons.map((b) => b.y - b.r))
  return viewH - top
}

interface Case {
  name: string
  viewW: number
  viewH: number
  insets: Insets
  touch: boolean
  slots: number
  /** 触屏端 DOM 任务栏的底边（实际由 getBoundingClientRect 量，这里给实测量级） */
  taskbarBottom: number
}

const CASES: Case[] = [
  {
    name: '桌面 1280×720', viewW: 1280, viewH: 720, insets: NO_INSETS,
    touch: false, slots: 7, taskbarBottom: 0,
  },
  {
    name: '桌面 1920×1080', viewW: 1920, viewH: 1080, insets: NO_INSETS,
    touch: false, slots: 7, taskbarBottom: 0,
  },
  {
    name: '窄窗口 480×800（放不下小地图）', viewW: 480, viewH: 800, insets: NO_INSETS,
    touch: false, slots: 3, taskbarBottom: 0,
  },
  {
    name: '桌面 + 刘海', viewW: 1280, viewH: 720,
    insets: { top: 47, right: 0, bottom: 34, left: 0 },
    touch: false, slots: 7, taskbarBottom: 0,
  },
  {
    name: '竖屏手机 390×844', viewW: 390, viewH: 844,
    insets: { top: 47, right: 0, bottom: 34, left: 0 },
    touch: true, slots: 7, taskbarBottom: 237,
  },
  {
    name: '横屏手机 844×390', viewW: 844, viewH: 390,
    insets: { top: 0, right: 47, bottom: 21, left: 47 },
    touch: true, slots: 7, taskbarBottom: 128,
  },
  {
    name: '横屏手机 · 唤灵三招', viewW: 844, viewH: 390,
    insets: { top: 0, right: 47, bottom: 21, left: 47 },
    touch: true, slots: 3, taskbarBottom: 128,
  },
]

function rectOf(c: Case, rows: number): Rect {
  return questRect({
    viewW: c.viewW,
    viewH: c.viewH,
    insets: c.insets,
    blockedTop: c.touch ? c.taskbarBottom : defaultBlockedTop(c.insets),
    bottomUsed: c.touch ? bottomUsedOf(c.viewW, c.viewH, c.slots, c.insets) : null,
    rows,
  })
}

describe('追踪条的位置', () => {
  for (const c of CASES) {
    describe(c.name, () => {
      // 展开是两行（引导一行 + 追踪一行），收起是一行。两种都要验
      for (const rows of [1, 2]) {
        it(`${rows} 行：不压血条、不压 HUD 面板、不压蓄气条`, () => {
          const r = rectOf(c, rows)
          expect(overlaps(r, shift(HP, c.insets)), '血条').toBe(false)
          expect(overlaps(r, shift(PANEL, c.insets)), 'HUD 面板').toBe(false)
          expect(overlaps(r, shift(CAST, c.insets)), '蓄气条').toBe(false)
        })

        it(`${rows} 行：不压技能栏 / 触屏技能按钮与摇杆`, () => {
          const r = rectOf(c, rows)
          if (!c.touch) {
            expect(overlaps(r, skillBarBand(c.viewW, c.viewH, c.insets))).toBe(false)
            return
          }
          for (const b of touchBoxes(c.viewW, c.viewH, c.slots, c.insets)) {
            expect(overlaps(r, b), JSON.stringify(b)).toBe(false)
          }
        })

        it(`${rows} 行：不压小地图`, () => {
          const r = rectOf(c, rows)
          const mm = minimapRect(c.viewW, c.insets)
          if (mm === null) return
          expect(overlaps(r, mm)).toBe(false)
        })

        it(`${rows} 行：整条在安全区里`, () => {
          const r = rectOf(c, rows)
          const safe = insetRect(c.viewW, c.viewH, c.insets)
          expect(contains(safe, r), JSON.stringify(r)).toBe(true)
        })
      }

      it('收起之后更矮，左缘与宽度不动 —— 收放时按钮不该横着跳', () => {
        const one = rectOf(c, 1)
        const two = rectOf(c, 2)
        expect(one.h).toBeLessThan(two.h)
        expect(one.x).toBe(two.x)
        expect(one.w).toBe(two.w)
      })

      it('一行放得下一颗按钮', () => {
        const r = rectOf(c, 1)
        expect(r.h).toBe(QUEST_ROW_H + QUEST_PAD * 2)
        expect(r.w).toBeGreaterThanOrEqual(120)
      })
    })
  }
})

describe('落位规则', () => {
  const base = {
    viewW: 1280, viewH: 720, insets: NO_INSETS, bottomUsed: null, rows: 2,
  }

  it('贴在上方那块东西的下沿 —— 桌面端接着蓄气条往下', () => {
    const r = questRect({ ...base, blockedTop: defaultBlockedTop() })
    expect(r.y).toBe(defaultBlockedTop() + QUEST_MARGIN)
    expect(r.x).toBe(QUEST_MARGIN)
  })

  /**
   * 触屏下任务栏被 CSS 挪到左上、十一颗按钮在窄屏上要换两三行。
   * 量出来的底边越低，追踪条就得跟着往下让 —— 让不动的时候才顶着控件。
   */
  it('上方那块越高，追踪条跟着往下让', () => {
    const a = questRect({ ...base, blockedTop: 100 })
    const b = questRect({ ...base, blockedTop: 200 })
    expect(b.y).toBe(a.y + 100)
  })

  /**
   * 两者冲突时**让上方**：盖住任务栏只是难看，盖住技能格是按不出招。
   * 横屏手机上任务栏换两行就会走到这一条。
   */
  it('上方那块低到没空间时，宁可被它盖住，也不越过底部控件', () => {
    const r = questRect({ ...base, blockedTop: 600, bottomUsed: 200 })
    const controlsTop = controlsTopOf({ viewH: 720, insets: NO_INSETS, bottomUsed: 200 })
    expect(r.y + r.h).toBeLessThanOrEqual(controlsTop - QUEST_MARGIN)
  })

  it('量到 0 或负数时不钻进刘海', () => {
    const i = { top: 47, right: 0, bottom: 34, left: 0 }
    const r = questRect({ ...base, insets: i, blockedTop: -100 })
    expect(r.y).toBeGreaterThanOrEqual(i.top)
  })

  it('窄屏按安全区实际宽度收，不探出右缘', () => {
    const i = { top: 0, right: 47, bottom: 0, left: 47 }
    const r = questRect({ ...base, viewW: 320, insets: i, blockedTop: 100 })
    expect(r.x + r.w).toBeLessThanOrEqual(320 - i.right)
  })

  /**
   * 120 px 的宽度地板会盖过安全区：极窄屏上 x+120 直接越过右缘，
   * 追踪条被屏幕裁掉一截。宽度地板只能保证正数，绝不能大于安全区宽度。
   */
  it('极窄屏与左右大安全区下都不越过安全区右缘', () => {
    const narrow = questRect({
      viewW: 120, viewH: 700, insets: NO_INSETS, blockedTop: 100, bottomUsed: null, rows: 1,
    })
    expect(narrow.x + narrow.w).toBeLessThanOrEqual(120)

    const inset = { top: 0, left: 40, right: 40, bottom: 0 }
    const wide = questRect({
      viewW: 200, viewH: 700, insets: inset, blockedTop: 100, bottomUsed: null, rows: 1,
    })
    expect(wide.x + wide.w).toBeLessThanOrEqual(160)
  })

  it('非有限输入不当 NaN 漏进矩形', () => {
    const r = questRect({ ...base, viewW: NaN, blockedTop: 100 })
    for (const k of ['x', 'y', 'w', 'h'] as const) {
      expect(Number.isFinite(r[k]), k).toBe(true)
    }
  })
})

describe('controlsTopOf', () => {
  it('桌面端按技能栏算', () => {
    expect(controlsTopOf({ viewH: 720, insets: NO_INSETS, bottomUsed: null }))
      .toBe(720 - SKILL_BAR_BOTTOM - SLOT_H)
  })

  it('触屏端按量出来的那一块算', () => {
    expect(controlsTopOf({ viewH: 844, insets: NO_INSETS, bottomUsed: 300 })).toBe(544)
  })
})

/**
 * place() 是 border-box，左右各 1px 边框；固定 10px 横向内边距会让根节点
 * 至少 22px 宽。安全区极窄时 rect 只有 4px，根节点自己就撑破右缘，
 * overflow:hidden 也救不了 —— 内边距必须跟着可用宽度收。
 */
describe('questInnerPad', () => {
  it('正常宽度保持 10px —— 桌面与手机的排版不变', () => {
    expect(questInnerPad(288)).toBe(10)
    expect(questInnerPad(120)).toBe(10)
    expect(questInnerPad(22)).toBe(10)
  })

  it('极窄矩形扣掉左右 1px 边框后再分内边距', () => {
    expect(questInnerPad(4)).toBe(1)
    expect(questInnerPad(3)).toBe(0)
    expect(questInnerPad(2)).toBe(0)
    expect(questInnerPad(1)).toBe(0)
  })

  it('非有限宽度不当 NaN 漏进内边距', () => {
    expect(questInnerPad(NaN)).toBe(0)
    expect(questInnerPad(Infinity)).toBe(0)
  })
})

/**
 * 1~21px 连「左右各 1px 边框 + 各 10px 内边距」都放不下，怎么调 padding
 * 都不可能渲染成一块能读的面板；唯一不越过安全区的做法是整条不显示。
 * 22px 正好是这条线，正常宽度全部通过。
 */
describe('questFits', () => {
  it('窄到放不下一个面板时返回 false', () => {
    expect(QUEST_MIN_RENDER_W).toBe(22)
    for (const w of [1, 4, 21]) expect(questFits(w), `${w}px`).toBe(false)
  })

  it('正常宽度可以渲染', () => {
    for (const w of [22, 288]) expect(questFits(w), `${w}px`).toBe(true)
  })
})

describe('questInnerPad 非有限输入', () => {
  it('NaN 宽度按 0 处理，不把内边距变成 NaN', () => {
    expect(questInnerPad(NaN)).toBe(0)
    expect(Number.isFinite(questInnerPad(NaN))).toBe(true)
  })
  it('Infinity 宽度也不抛 NaN', () => {
    expect(Number.isFinite(questInnerPad(Infinity))).toBe(true)
  })
})
