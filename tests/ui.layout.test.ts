import { describe, it, expect } from 'vitest'
import {
  UI_REF_EDGE, cameraZoomFor, effectiveUiScale, isNarrow, uiScaleFor,
  type Viewport,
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
