/**
 * lineOfSight 端点对称性（G15）。
 *
 * 视线是「两点之间有没有遮挡」的判定，不该跟谁是先写的端点有关。
 * 原实现用 Bresenham 从 a 走向 b，平手规则的符号随方向翻转，导致同一对
 * 端点正反查询结果不同。这里穷举小图把它钉死。
 */
import { describe, expect, it } from 'vitest'
import {
  lineOfSight, sightLineCells, sightLineText,
  auditLineOfSight, auditSightPair, type Grid,
} from '../shared/pathfind'

function gridOf(w: number, h: number, mask: number): Grid {
  return {
    w, h,
    cells: Uint8Array.from({ length: w * h }, (_, i) => (mask >> i) & 1),
  }
}

describe('lineOfSight —— 端点对称', () => {
  it('穷举 3×3 全部障碍布局，任意两格正反查询必须相同', () => {
    let checked = 0
    let visible = 0
    for (let mask = 0; mask < 1 << 9; mask++) {
      const g = gridOf(3, 3, mask)
      for (let a = 0; a < 9; a++) {
        for (let b = 0; b < 9; b++) {
          const ax = a % 3; const ay = Math.floor(a / 3)
          const bx = b % 3; const by = Math.floor(b / 3)
          const forward = lineOfSight(g, ax, ay, bx, by)
          const reverse = lineOfSight(g, bx, by, ax, ay)
          expect(forward, `mask=${mask} ${ax},${ay}->${bx},${by}`).toBe(reverse)
          if (forward) visible++
          checked++
        }
      }
    }
    expect(checked).toBe(9 * 9 * (1 << 9))
    expect(visible).toBeGreaterThan(0)
  })

  it('抽样 4×4 障碍布局，正反查询也必须相同', () => {
    let checked = 0
    for (let mask = 0; mask < 1 << 16; mask += 137) {
      const g = gridOf(4, 4, mask)
      for (let a = 0; a < 16; a++) {
        for (let b = 0; b < 16; b++) {
          expect(
            lineOfSight(g, a % 4, Math.floor(a / 4), b % 4, Math.floor(b / 4)),
            `mask=${mask} ${a}->${b}`,
          ).toBe(lineOfSight(g, b % 4, Math.floor(b / 4), a % 4, Math.floor(a / 4)))
          checked++
        }
      }
    }
    expect(checked).toBeGreaterThan(10000)
  })

  it('原单向可见案例：正反取同一个答案（不能一端可见一端被挡）', () => {
    const g = gridOf(4, 4, 0b0000000000111111)
    const forward = lineOfSight(g, 2, 0, 0, 1)
    expect(lineOfSight(g, 0, 1, 2, 0)).toBe(forward)
  })

  it('越界与非有限端点正反都不可见，同格正反都可见', () => {
    const g = gridOf(4, 4, 0xffff)
    for (const bad of [-1, 4, NaN, Infinity, -Infinity]) {
      expect(lineOfSight(g, bad, 1, 1, 1)).toBe(false)
      expect(lineOfSight(g, 1, 1, bad, 1)).toBe(false)
    }
    expect(lineOfSight(g, 2, 2, 2, 2)).toBe(true)
  })
})

describe('lineOfSight —— 坏网格与小数端点守门', () => {
  it('坏网格（null / 非有限尺寸 / 无 cells）不抛错，一律不可见', () => {
    const good = gridOf(2, 2, 0b1111)
    for (const bad of [
      null,
      undefined,
      { ...good, w: NaN },
      { ...good, h: Infinity },
      { ...good, cells: null },
    ] as unknown as Grid[]) {
      expect(() => lineOfSight(bad, 0, 0, 1, 1), 'bad grid must not throw').not.toThrow()
      expect(lineOfSight(bad, 0, 0, 1, 1)).toBe(false)
    }
  })

  it('小数端点不进入 cells 索引，正反都不可见且重复读数确定', () => {
    const cells = new Proxy({ 0: 1, 1: 1, 2: 1, 3: 1 } as Record<string, number>, {
      get(target, key) {
        if (typeof key === 'string' && key.includes('.')) {
          throw new Error(`fractional cell index: ${key}`)
        }
        return target[key as string]
      },
    })
    const g = { w: 2, h: 2, cells } as unknown as Grid
    for (const [ax, ay] of [[0.5, 0], [0, 0.5], [1.25, 1.5]]) {
      expect(() => lineOfSight(g, ax, ay, 1, 1)).not.toThrow()
      expect(lineOfSight(g, ax, ay, 1, 1)).toBe(false)
      expect(lineOfSight(g, 1, 1, ax, ay)).toBe(false)
    }
    expect(lineOfSight(g, 0, 0, 1, 1)).toBe(true)
    expect(lineOfSight(g, 1, 1, 0, 0)).toBe(true)
  })
})

describe('sightLineCells —— 视线格序列与文案', () => {
  it('序列含首尾格，相邻每步只走一格，反向查询给出严格倒序', () => {
    const g = gridOf(4, 4, 0xffff)
    const forward = sightLineCells(g, 0, 0, 3, 2)
    expect(forward[0]).toEqual({ cx: 0, cy: 0 })
    expect(forward.at(-1)).toEqual({ cx: 3, cy: 2 })
    for (let i = 1; i < forward.length; i++) {
      expect(Math.max(
        Math.abs(forward[i].cx - forward[i - 1].cx),
        Math.abs(forward[i].cy - forward[i - 1].cy),
      )).toBe(1)
    }
    expect(sightLineCells(g, 3, 2, 0, 0)).toEqual([...forward].reverse())
    for (let a = 0; a < 16; a++) {
      for (let b = 0; b < 16; b++) {
        const f = sightLineCells(g, a % 4, Math.floor(a / 4), b % 4, Math.floor(b / 4))
        const r = sightLineCells(g, b % 4, Math.floor(b / 4), a % 4, Math.floor(a / 4))
        expect(r, `${a}->${b}`).toEqual([...f].reverse())
      }
    }
  })

  it('同格只有一格；坏网格/小数/越界端点给空序列', () => {
    const g = gridOf(4, 4, 0xffff)
    expect(sightLineCells(g, 2, 2, 2, 2)).toEqual([{ cx: 2, cy: 2 }])
    expect(sightLineCells(null as never, 0, 0, 1, 1)).toEqual([])
    expect(sightLineCells(g, 0.5, 0, 1, 1)).toEqual([])
    expect(sightLineCells(g, -1, 0, 1, 1)).toEqual([])
  })

  it('视线文案给出格数与通视结论，坏输入给空串', () => {
    const g = gridOf(4, 4, 0xffff)
    const open = sightLineText(g, 0, 0, 3, 3)
    expect(open).toContain('通视')
    expect(open).toContain(`${sightLineCells(g, 0, 0, 3, 3).length}`)
    const blocked = gridOf(4, 4, 0xffff)
    blocked.cells[5] = 0
    expect(sightLineText(blocked, 0, 0, 3, 3)).toContain('受阻')
    expect(sightLineText(g, -1, 0, 1, 1)).toBe('')
  })
})

describe('lineOfSight 审计 —— R5 不变量', () => {
  it('3×3 全图审计零问题，计数完整且报告可复现', () => {
    const report = auditLineOfSight()
    expect(report.ok).toBe(true)
    expect(report.problems).toEqual([])
    expect(report.checked).toBe(9 * 9 * (1 << 9))
    expect(report.asymmetric).toBe(0)
    expect(report.badSequence).toBe(0)
    expect(report.deterministic).toBe(true)
    expect(report).toEqual(auditLineOfSight())
  })

  it('单点审计可注入敌意网格自证：读数不确定会被抓出', () => {
    let reads = 0
    const hostile = {
      w: 3, h: 3,
      get cells(): Uint8Array {
        reads++
        // 前 8 次读到的全通，之后全堵：同一对端点两次查询必然不同
        return new Uint8Array(9).fill(reads <= 8 ? 1 : 0)
      },
    } as unknown as Grid
    const audit = auditSightPair(hostile, 0, 0, 2, 2)
    expect(audit.deterministic).toBe(false)
    const good = gridOf(3, 3, 0b111111111)
    expect(auditSightPair(good, 0, 0, 2, 2)).toEqual({
      symmetric: true, reversible: true, deterministic: true,
    })
  })
})
