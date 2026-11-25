/**
 * 触屏排版退化覆盖（G20）。
 *
 * 极矮视口里技能按钮的行距会退化：带宽不足时不能让几颗叠成一个点，
 * 也不能把整叠推出屏幕。这里钉住「每颗可见、可点、互不重叠」。
 */
import { describe, expect, it } from 'vitest'
import {
  touchLayout, touchLayoutSafe, hitButton,
  touchLayoutRows, touchOverlayText, auditTouchLayout,
} from '../client/ui/touchLayout'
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

describe('touchLayoutSafe —— 与调试安全区参数集成', () => {
  it('没有调试参数时用传入 insets，布局与 touchLayout 逐字一致', () => {
    const a = touchLayoutSafe(390, 844, 7, NO_INSETS, '')
    expect(a.insets).toEqual(NO_INSETS)
    expect(a.layout).toEqual(touchLayout(390, 844, 7))
    const notch = { top: 20, right: 10, bottom: 30, left: 40 }
    expect(touchLayoutSafe(390, 844, 7, notch, '').insets).toEqual(notch)
  })

  it('?insets= 覆盖后先夹到 40% 再排版，按钮不越可用区', () => {
    const a = touchLayoutSafe(390, 100, 7, NO_INSETS, '?insets=50,0,50,0')
    expect(a.insets.top).toBe(40)
    expect(a.insets.bottom).toBe(40)
    // 集成契约：夹后的 insets 就是 touchLayout 收到的那一份
    expect(a.layout).toEqual(touchLayout(390, 100, 7, a.insets))
    expect(a.layout.buttons.length).toBeGreaterThan(0)
  })

  it('残缺/坏调试参数回退到调用方 insets，重复调用确定', () => {
    const notch = { top: 5, right: 6, bottom: 7, left: 8 }
    for (const s of ['?insets=x', '?insets=1,2,3', '?insets=1,,3,4']) {
      const a = touchLayoutSafe(390, 844, 7, notch, s)
      expect(a.insets).toEqual(notch)
      expect(a.layout).toEqual(touchLayout(390, 844, 7, notch))
    }
    expect(touchLayoutSafe(390, 844, 7, notch, '?insets=1,2,3,4'))
      .toEqual(touchLayoutSafe(390, 844, 7, notch, '?insets=1,2,3,4'))
  })
})

describe('touchLayout 叠层派生数据', () => {
  const layout = touchLayout(390, 844, 7)

  it('摇杆一行 + 每颗按钮一行，坐标取自排版且命中半径更大', () => {
    const rows = touchLayoutRows(layout)
    expect(rows).toHaveLength(layout.buttons.length + 1)
    expect(rows[0]).toMatchObject({ id: 'stick', x: layout.stick.x, y: layout.stick.y, r: layout.stick.r })
    for (let i = 0; i < layout.buttons.length; i++) {
      const b = layout.buttons[i]
      const row = rows[i + 1]
      expect(row).toMatchObject({ id: b.id, label: b.label, x: b.x, y: b.y, r: b.r })
      expect(row.hitR).toBeGreaterThan(row.r)
    }
    expect(touchLayoutRows(layout)).not.toBe(rows)
    rows[0].label = '改过'
    expect(touchLayoutRows(layout)[0].label).not.toBe('改过')
  })

  it('坏布局给空数组，文案给空串；正常文案点名键数与摇杆', () => {
    for (const bad of [null, undefined, {}, { buttons: null }, { stick: null, buttons: [] }] as never[]) {
      expect(touchLayoutRows(bad)).toEqual([])
      expect(touchOverlayText(bad)).toBe('')
    }
    const text = touchOverlayText(layout)
    expect(text).toContain('触屏布局')
    expect(text).toContain(`${layout.buttons.length}`)
    expect(text).toContain('摇杆')
  })
})

describe('touchLayout 审计 —— R5 不变量', () => {
  it('真实布局（正常/退化/零面积）零问题，报告可复现', () => {
    for (const [w, h] of [[390, 844], [390, 40], [100, 0]] as Array<[number, number]>) {
      const l = touchLayout(w, h, 7)
      const report = auditTouchLayout(l, { w, h })
      expect(report.ok, `${w}×${h}: ${report.problems.join(';')}`).toBe(true)
      expect(report.problems).toEqual([])
      expect(report.buttons).toBe(l.buttons.length)
      expect(report.deterministic).toBe(true)
      expect(report).toEqual(auditTouchLayout(l, { w, h }))
    }
  })

  it('注入坏布局：出界/重叠/非有限坐标都被抓出', () => {
    const good = touchLayout(390, 844, 7)
    const out = {
      ...good,
      buttons: [{ ...good.buttons[0], x: -100 }, ...good.buttons.slice(1)],
    }
    expect(auditTouchLayout(out, { w: 390, h: 844 }).problems.some((p) => p.includes('出界'))).toBe(true)
    const overlap = {
      ...good,
      buttons: [{ ...good.buttons[0] }, { ...good.buttons[0] }, ...good.buttons.slice(1)],
    }
    expect(auditTouchLayout(overlap, { w: 390, h: 844 }).problems.some((p) => p.includes('重叠'))).toBe(true)
    const nan = {
      ...good,
      buttons: [{ ...good.buttons[0], y: NaN }, ...good.buttons.slice(1)],
    }
    expect(auditTouchLayout(nan, { w: 390, h: 844 }).problems.some((p) => p.includes('非有限'))).toBe(true)
    expect(auditTouchLayout(null, { w: 390, h: 844 }).problems).toEqual(['布局非法'])
  })
})
