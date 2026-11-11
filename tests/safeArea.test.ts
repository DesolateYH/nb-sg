import { describe, it, expect } from 'vitest'
import {
  NO_INSETS, clampInsets, insetRect, parseInsetsParam,
} from '../client/ui/safeArea'

describe('parseInsetsParam', () => {
  it('没给就是 null —— 调试参数不存在时走真正的 env()', () => {
    expect(parseInsetsParam('')).toBeNull()
    expect(parseInsetsParam('?touch=1')).toBeNull()
  })

  it('按 上,右,下,左 解析', () => {
    expect(parseInsetsParam('?insets=47,0,34,0'))
      .toEqual({ top: 47, right: 0, bottom: 34, left: 0 })
  })

  it('和别的参数混在一起也认得', () => {
    expect(parseInsetsParam('?touch=1&insets=1,2,3,4'))
      .toEqual({ top: 1, right: 2, bottom: 3, left: 4 })
  })

  it('残缺或非数字一律当没给 —— 调试参数写错了不该让 UI 排到屏幕外', () => {
    expect(parseInsetsParam('?insets=1,2,3')).toBeNull()
    expect(parseInsetsParam('?insets=a,b,c,d')).toBeNull()
    expect(parseInsetsParam('?insets=')).toBeNull()
  })

  it('空段当没给 —— Number("") 是 0，不应被当成真实的 0', () => {
    expect(parseInsetsParam('?insets=,,,')).toBeNull()
    expect(parseInsetsParam('?insets=1,,3,4')).toBeNull()
  })
})

describe('clampInsets', () => {
  it('负数与 NaN 当 0 —— env() 在个别浏览器里会给出奇怪的值', () => {
    expect(clampInsets({ top: -5, right: NaN, bottom: 3, left: 0 }, 800, 600))
      .toEqual({ top: 0, right: 0, bottom: 3, left: 0 })
  })

  it('大到吃掉半屏的一律砍回来 —— 安全区再大也不该让可用区归零', () => {
    const i = clampInsets({ top: 900, right: 0, bottom: 900, left: 0 }, 800, 600)
    expect(i.top + i.bottom).toBeLessThan(600)
  })

  it('正常值原样通过', () => {
    const i = { top: 47, right: 0, bottom: 34, left: 0 }
    expect(clampInsets(i, 390, 844)).toEqual(i)
  })

  it('视口尺寸非有限时整组当 0 —— cap 变 NaN 会把 insets 全污染成 NaN', () => {
    expect(clampInsets({ top: 10, right: 10, bottom: 10, left: 10 }, NaN, NaN))
      .toEqual({ top: 0, right: 0, bottom: 0, left: 0 })
    expect(clampInsets({ top: 10, right: 10, bottom: 10, left: 10 }, Infinity, 600))
      .toEqual({ top: 10, right: 0, bottom: 10, left: 0 })
  })
})

describe('insetRect', () => {
  it('从四边缩进去', () => {
    expect(insetRect(390, 844, { top: 47, right: 5, bottom: 34, left: 5 }))
      .toEqual({ x: 5, y: 47, w: 380, h: 763 })
  })

  it('零安全区就是整块屏幕 —— 桌面端必须与从前逐像素相同', () => {
    expect(insetRect(1280, 633, NO_INSETS)).toEqual({ x: 0, y: 0, w: 1280, h: 633 })
  })

  it('insets 加起来超过视口时宽高不为负 —— 负尺寸矩形会让 touchLayout 算出空夹区', () => {
    const r = insetRect(100, 100, { top: 60, right: 60, bottom: 60, left: 60 })
    expect(r.w).toBeGreaterThanOrEqual(0)
    expect(r.h).toBeGreaterThanOrEqual(0)
    expect(r.w).toBe(0)
    expect(r.h).toBe(0)
  })

  it('非有限输入产出有限矩形 —— 生 raw insets 或 NaN 尺寸不污染下游', () => {
    const r = insetRect(NaN, 844, { top: 0, right: 0, bottom: 0, left: 0 })
    expect(Number.isFinite(r.w)).toBe(true)
    expect(Number.isFinite(r.h)).toBe(true)
    expect(insetRect(390, 844, { top: NaN, right: 0, bottom: 0, left: NaN }).w).toBe(390)
  })
})
