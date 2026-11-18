import { describe, it, expect } from 'vitest'
import { VIEW_H, VIEW_W } from '../shared/constants'
import { BAJUN_EAST } from '../shared/map'
import { NO_INSETS } from '../client/ui/safeArea'
import {
  ATTACK, CAST, DEPTH_UI, EXP, EXP_TEXT, HP, HP_TEXT, LEVEL_RIGHT,
  MINIMAP_MARGIN, MINIMAP_SIZE, PANEL, PANEL_BARS, SKILL_BAR_BOTTOM, TITLE, WUZHU,
  contains, minimapRect, overlaps, targetLabel, type Rect,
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

describe('minimapRect 的纵向放不下', () => {
  /**
   * 1280×150 这类矮窗口（桌面端拖出来的横条、手机上分屏）里，
   * 按宽度算小地图放得下，但 168px 的方块会从 y=10 画到 178 ——
   * 整块落在屏幕外，调用方却仍每帧摆位置。和宽度那一侧一样：
   * 放不下就返回 null，让调用方隐藏。
   */
  it('1280×150 放不下就不画', () => {
    expect(minimapRect(1280, NO_INSETS, 150)).toBeNull()
  })

  it('1280×720 放得下，位置与从前逐像素相同', () => {
    const r = minimapRect(1280, NO_INSETS, 720)
    expect(r).not.toBeNull()
    expect(r).toEqual(minimapRect(1280))
    expect(r!.y).toBe(MINIMAP_MARGIN)
  })

  it('刚好放得下高度时出现，少一像素就隐藏', () => {
    const need = MINIMAP_MARGIN + MINIMAP_SIZE + MINIMAP_MARGIN
    expect(minimapRect(1280, NO_INSETS, need)).not.toBeNull()
    expect(minimapRect(1280, NO_INSETS, need - 1)).toBeNull()
  })
})

describe('minimapRect 的非有限输入', () => {
  /**
   * NaN 参与比较恒假：safeW < 阈值 为假会跳过「放不下」的判断，
   * 最后返回 x/y 为 NaN 的矩形，调用方每帧摆一个 NaN 位置的小地图。
   * 和宽度/高度放不下一样：算不出就返回 null 让调用方隐藏。
   */
  it('非有限宽或安全区返回 null —— 不返回 NaN 矩形', () => {
    expect(minimapRect(NaN)).toBeNull()
    expect(minimapRect(Infinity)).toBeNull()
    expect(minimapRect(1280, { top: NaN, right: 0, bottom: 0, left: 0 })).toBeNull()
    expect(minimapRect(1280, { top: 0, right: NaN, bottom: 0, left: 0 })).toBeNull()
    expect(minimapRect(1280, { top: 0, right: 0, bottom: 0, left: NaN })).toBeNull()
  })

  it('非有限高度返回 null，不有限高 +Infinity 仍是放得下', () => {
    expect(minimapRect(1280, NO_INSETS, NaN)).toBeNull()
    expect(minimapRect(1280, NO_INSETS, Infinity)).not.toBeNull()
    expect(minimapRect(1280)).not.toBeNull()
  })
})

describe('DEPTH_UI', () => {
  it('**高于世界里任何东西**', () => {
    // 场景元素与角色都按 depthOf(地面线 y) 排，上界是地图高度；
    // 名字与血条再 +1。第 21 轮把静态场景从 -100000 拆成按 y 排序之后，
    // 原来的 99~101 就不够了——竹子会画在 HUD 面板上
    expect(DEPTH_UI).toBeGreaterThan(BAJUN_EAST.height + 8)
  })

  it('低于飘字与系统提示 —— 那两样必须压在 HUD 之上', () => {
    // GameScene / Effects 里那几处用的是 1000000
    expect(DEPTH_UI).toBeLessThan(1000000)
  })

  it('留出足够余量给 +1 / +2 那两层，不会撞到提示层', () => {
    expect(DEPTH_UI + 2).toBeLessThan(1000000)
  })
})

describe('targetLabel', () => {
  it('锁定目标时给一行指向符 + 名字，没锁时空串 —— 空串让 widget 自己隐藏', () => {
    expect(targetLabel('竹叶青')).toBe('→ 竹叶青')
    expect(targetLabel('精英 红貂')).toBe('→ 精英 红貂')
    expect(targetLabel(null)).toBe('')
    expect(targetLabel('')).toBe('')
  })

  it('坏输入不炸也不画出「→ undefined」', () => {
    expect(targetLabel(undefined as never)).toBe('')
    expect(targetLabel(0 as never)).toBe('')
  })
})
