import { describe, it, expect } from 'vitest'
import {
  UI_REF_EDGE, cameraZoomFor, effectiveUiScale, isNarrow, uiScaleFor,
  type Viewport,
  buttonLayout,
} from '../client/ui/layout'

const IPHONE_P: Viewport = { w: 390, h: 844 }
const IPHONE_L: Viewport = { w: 844, h: 390 }
const IPAD_P: Viewport = { w: 820, h: 1180 }
const DESKTOP: Viewport = { w: 1280, h: 720 }

describe('相机缩放', () => {
  it('桌面端恒为 1 —— 现有观感一个像素都不动', () => {
    expect(cameraZoomFor(DESKTOP, false)).toBe(1)
    // 即便视口是手机尺寸，只要不是粗指针就不缩放（桌面缩小窗口）
    expect(cameraZoomFor(IPHONE_P, false)).toBe(1)
  })

  it('触屏端按短边定，横竖屏切换时不变 —— 角色不会突然变大变小', () => {
    expect(cameraZoomFor(IPHONE_P, true)).toBeCloseTo(390 / UI_REF_EDGE, 6)
    expect(cameraZoomFor(IPHONE_L, true)).toBeCloseTo(390 / UI_REF_EDGE, 6)
    expect(cameraZoomFor(IPHONE_P, true)).toBe(cameraZoomFor(IPHONE_L, true))
  })

  it('大屏封顶 1.1，小屏兜底 0.7', () => {
    expect(cameraZoomFor(IPAD_P, true)).toBe(1.1)
    expect(cameraZoomFor({ w: 200, h: 400 }, true)).toBe(0.7)
  })
})

describe('UI 缩放', () => {
  it('按短边定', () => {
    expect(uiScaleFor(IPHONE_P)).toBeCloseTo(390 / UI_REF_EDGE, 6)
  })

  it('钳在 0.85..1.4：小屏按钮不至于点不着，大屏不至于占满', () => {
    expect(uiScaleFor({ w: 200, h: 400 })).toBe(0.85)
    expect(uiScaleFor({ w: 2000, h: 2000 })).toBe(1.4)
  })

  it('横竖屏切换时不变', () => {
    expect(uiScaleFor(IPHONE_P)).toBe(uiScaleFor(IPHONE_L))
  })
})

describe('实际生效的 UI 比例', () => {
  it('桌面端恒为 1 —— 桌面短边 720 算出来是 1.71（钳到 1.4），直接用会放大 40%', () => {
    expect(effectiveUiScale(DESKTOP, false)).toBe(1)
    expect(effectiveUiScale(IPHONE_P, false)).toBe(1)
  })

  it('触屏端才按短边缩放', () => {
    expect(effectiveUiScale(IPHONE_P, true)).toBeCloseTo(390 / UI_REF_EDGE, 6)
    expect(effectiveUiScale(IPAD_P, true)).toBe(1.4)
  })
})

describe('窄屏判定', () => {
  it('手机横竖屏都算窄屏 —— 背包要改成居中浮层', () => {
    expect(isNarrow(IPHONE_P)).toBe(true)
    expect(isNarrow(IPHONE_L)).toBe(true)
  })

  it('平板与桌面不算', () => {
    expect(isNarrow(IPAD_P)).toBe(false)
    expect(isNarrow(DESKTOP)).toBe(false)
  })
})

describe('按钮布局', () => {
  const cases: Array<[string, Viewport]> = [
    ['iPhone 竖屏', IPHONE_P],
    ['iPhone 横屏', IPHONE_L],
    ['iPad 竖屏', IPAD_P],
    ['极窄机型', { w: 320, h: 568 }],
  ]

  for (const [name, v] of cases) {
    const bs = buttonLayout(v, effectiveUiScale(v, true))

    it(`${name}：每个按钮的命中直径都 ≥ 44 CSS px（Apple HIG 下限）`, () => {
      for (const b of bs) {
        expect(b.r * 2, `${b.id} 太小`).toBeGreaterThanOrEqual(44)
      }
    })

    it(`${name}：按钮两两不重叠`, () => {
      for (let i = 0; i < bs.length; i++) {
        for (let j = i + 1; j < bs.length; j++) {
          const d = Math.hypot(bs[i].cx - bs[j].cx, bs[i].cy - bs[j].cy)
          expect(d, `${bs[i].id} 与 ${bs[j].id} 重叠`).toBeGreaterThanOrEqual(bs[i].r + bs[j].r)
        }
      }
    })

    it(`${name}：按钮全部落在视口内`, () => {
      for (const b of bs) {
        expect(b.cx - b.r, `${b.id} 左越界`).toBeGreaterThanOrEqual(0)
        expect(b.cy - b.r, `${b.id} 上越界`).toBeGreaterThanOrEqual(0)
        expect(b.cx + b.r, `${b.id} 右越界`).toBeLessThanOrEqual(v.w)
        expect(b.cy + b.r, `${b.id} 下越界`).toBeLessThanOrEqual(v.h)
      }
    })
  }

  it('五个控件齐全：普攻、技能、药、拾取、话', () => {
    const ids = buttonLayout(IPHONE_P, 1).map((b) => b.id).sort()
    expect(ids).toEqual(['attack', 'chat', 'medicine', 'pickup', 'skill'])
  })

  it('不出「停手」按钮 —— 摇杆松手即停，那个按钮是多余的', () => {
    expect(buttonLayout(IPHONE_P, 1).map((b) => b.id)).not.toContain('stop')
  })

  it('不出「包」按钮 —— 人物/背包/技能三页归 DOM 任务栏，别两个入口', () => {
    expect(buttonLayout(IPHONE_P, 1).map((b) => b.id)).not.toContain('bag')
  })

  it('普攻是最大的那个，且在右下角 —— 拇指自然落点', () => {
    const bs = buttonLayout(IPHONE_P, effectiveUiScale(IPHONE_P, true))
    const attack = bs.find((b) => b.id === 'attack')!
    for (const b of bs) expect(attack.r).toBeGreaterThanOrEqual(b.r)
    for (const b of bs) {
      if (b.id === 'attack') continue
      expect(attack.cx + attack.cy).toBeGreaterThan(b.cx + b.cy)
    }
  })

  it('摇杆归左半屏：所有按钮的圆心都在右半屏', () => {
    for (const [, v] of cases) {
      for (const b of buttonLayout(v, effectiveUiScale(v, true))) {
        expect(b.cx, `${b.id} 落进了摇杆区`).toBeGreaterThan(v.w / 2)
      }
    }
  })
})
