/**
 * 触屏排版退化覆盖（G20）。
 *
 * 极矮视口里技能按钮的行距会退化：带宽不足时不能让几颗叠成一个点，
 * 也不能把整叠推出屏幕。这里钉住「每颗可见、可点、互不重叠」。
 */
import { describe, expect, it } from 'vitest'
import { touchLayout, touchLayoutSafe, hitButton } from '../client/ui/touchLayout'
import { NO_INSETS } from '../client/ui/safeArea'

const CASES: Array<[number, number]> = [[390, 40], [390, 50], [844, 36]]

describe('touchLayout —— 技能带宽不足的退化视口', () => {
  for (const [w, h] of CASES) {
    it(`${w}×${h} 的技能按钮全部在屏内、中心互异且可点中`, () => {
      const layout = touchLayout(w, h, 7)
      const skills = layout.buttons.filter((b) => b.slot >= 0)
      expect(skills.length).toBe(7)
      for (const b of skills) {
        expect(b.x - b.r, `${b.id} 左缘出界`).toBeGreaterThanOrEqual(0)
        expect(b.x + b.r, `${b.id} 右缘出界`).toBeLessThanOrEqual(w)
        expect(b.y - b.r, `${b.id} 上缘出界`).toBeGreaterThanOrEqual(0)
        expect(b.y + b.r, `${b.id} 下缘出界`).toBeLessThanOrEqual(h)
        expect(hitButton(layout, b.x, b.y)?.id, `${b.id} 点不中`).toBe(b.id)
      }
      const centers = skills.map((b) => `${b.x},${b.y}`)
      expect(new Set(centers).size, '中心两两不同，单行/多行都能逐颗点中').toBe(7)
      for (let i = 0; i < skills.length; i++) {
        for (let k = i + 1; k < skills.length; k++) {
          const a = skills[i]
          const b = skills[k]
          expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.id} 与 ${b.id} 叠在一起`)
            .toBeGreaterThan(a.r + b.r)
        }
      }
    })
  }
})

describe('touchLayout —— 安全区面积归零', () => {
  const CASES: Array<{
    name: string; w: number; h: number; insets?: typeof NO_INSETS
  }> = [
    { name: '零高视口', w: 100, h: 0 },
    { name: '零宽视口', w: 0, h: 100 },
    { name: '零面积', w: 0, h: 0 },
    { name: '上下安全区吃满高度', w: 390, h: 100, insets: { top: 50, right: 0, bottom: 50, left: 0 } },
    { name: '非有限视口', w: NaN, h: NaN },
  ]

  for (const c of CASES) {
    it(`${c.name} 不摆不可点的按钮，坐标全有限`, () => {
      const layout = touchLayout(c.w, c.h, 7, c.insets ?? NO_INSETS)
      expect(layout.buttons).toEqual([])
      expect(Number.isFinite(layout.stick.x)).toBe(true)
      expect(Number.isFinite(layout.stick.y)).toBe(true)
      expect(layout.stick.r).toBe(0)
      expect(hitButton(layout, 0, 0)).toBeNull()
    })
  }

  it('正常视口仍摆满按钮，不因退化守门误伤', () => {
    expect(touchLayout(390, 844, 7).buttons.length).toBeGreaterThan(0)
    expect(touchLayout(844, 390, 7).buttons.length).toBeGreaterThan(0)
  })
})

