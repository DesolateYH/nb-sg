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
})

describe('insetRect', () => {
  it('从四边缩进去', () => {
    expect(insetRect(390, 844, { top: 47, right: 5, bottom: 34, left: 5 }))
      .toEqual({ x: 5, y: 47, w: 380, h: 763 })
  })

  it('零安全区就是整块屏幕 —— 桌面端必须与从前逐像素相同', () => {
    expect(insetRect(1280, 633, NO_INSETS)).toEqual({ x: 0, y: 0, w: 1280, h: 633 })
  })
})
