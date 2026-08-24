import { describe, it, expect } from 'vitest'
import { VIEW_H, VIEW_W } from '../shared/constants'
import {
  ATTACK, CAST, EXP, EXP_TEXT, HP, HP_TEXT, LEVEL_RIGHT, PANEL,
  PANEL_BARS, SKILL_BAR_BOTTOM, TITLE, WUZHU,
  contains, overlaps, type Rect,
} from '../client/ui/hudLayout'

/** 文字锚点当成一个小方块看，判它落在哪儿 */
const dot = (p: { x: number; y: number }): Rect => ({ x: p.x, y: p.y, w: 1, h: 1 })

const SCREEN: Rect = { x: 0, y: 0, w: VIEW_W, h: VIEW_H }

describe('HUD 面板', () => {
  it('整块在屏幕内', () => {
    expect(contains(SCREEN, PANEL)).toBe(true)
  })

  it('两条状态条都完整落在面板里 —— 探出去的那一截会压在地形上', () => {
    for (const [name, r] of Object.entries(PANEL_BARS)) {
      expect(contains(PANEL, r), name).toBe(true)
    }
  })

  it('条与条互不重叠', () => {
    const list = Object.entries(PANEL_BARS)
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        expect(overlaps(list[i][1], list[j][1]), `${list[i][0]} × ${list[j][0]}`).toBe(false)
      }
    }
  })

  it('PANEL_BARS 登记齐全 —— 漏登记的那块，「两两不重叠」就管不到它', () => {
    expect(Object.values(PANEL_BARS)).toContain(HP)
    expect(Object.values(PANEL_BARS)).toContain(EXP)
  })

  it('文字锚点都在面板里', () => {
    for (const [name, p] of Object.entries({ TITLE, HP_TEXT, EXP_TEXT, WUZHU, ATTACK })) {
      expect(contains(PANEL, dot(p)), name).toBe(true)
    }
  })

  it('等级右对齐在面板右内缘之内', () => {
    expect(LEVEL_RIGHT).toBeLessThanOrEqual(PANEL.x + PANEL.w)
    expect(LEVEL_RIGHT).toBeGreaterThan(PANEL.x + PANEL.w / 2)
  })

  it('血量数字压在血条正中 —— 放条右边会挤到经验值文字', () => {
    expect(HP_TEXT.x).toBeCloseTo(HP.x + HP.w / 2, 9)
    expect(HP_TEXT.y).toBeCloseTo(HP.y + HP.h / 2, 9)
  })

  it('经验数字在经验条右边，不压在条上 —— 条只有 6px，压上去字会盖满', () => {
    expect(EXP_TEXT.x).toBeGreaterThanOrEqual(EXP.x + EXP.w)
  })

  it('经验条比血条细 —— 它是次要信息', () => {
    expect(EXP.h).toBeLessThan(HP.h)
  })

  it('五铢与普攻同一行且横向让开 —— 挤在一起会连成一串看不懂的字', () => {
    expect(WUZHU.y).toBe(ATTACK.y)
    expect(ATTACK.x - WUZHU.x).toBeGreaterThanOrEqual(60)
  })

  it('蓄气条在面板**之外**的下方', () => {
    expect(overlaps(PANEL, CAST)).toBe(false)
    expect(CAST.y).toBeGreaterThanOrEqual(PANEL.y + PANEL.h)
    expect(contains(SCREEN, CAST)).toBe(true)
  })

  it('蓄气条与血条同宽 —— 两条不同宽的进度条并排读起来是两套东西', () => {
    expect(CAST.w).toBe(HP.w)
    expect(CAST.x).toBe(HP.x)
  })

  it('面板不会顶到技能栏 —— 技能栏在屏幕底部', () => {
    expect(PANEL.y + PANEL.h).toBeLessThan(VIEW_H - SKILL_BAR_BOTTOM)
  })
})

describe('overlaps / contains', () => {
  it('相邻但不相交算不重叠', () => {
    expect(overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 })).toBe(false)
  })

  it('相交一像素也算重叠', () => {
    expect(overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 9, y: 9, w: 10, h: 10 })).toBe(true)
  })

  it('完全包含时两者重叠', () => {
    expect(overlaps({ x: 0, y: 0, w: 100, h: 100 }, { x: 10, y: 10, w: 5, h: 5 })).toBe(true)
  })

  it('contains 允许贴边，不允许探出', () => {
    const outer = { x: 0, y: 0, w: 100, h: 100 }
    expect(contains(outer, { x: 0, y: 0, w: 100, h: 100 })).toBe(true)
    expect(contains(outer, { x: 0, y: 0, w: 101, h: 100 })).toBe(false)
    expect(contains(outer, { x: -1, y: 0, w: 10, h: 10 })).toBe(false)
  })
})
