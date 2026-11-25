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

