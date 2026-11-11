import { describe, it, expect } from 'vitest'
import { Foliage } from '../client/render/foliage'
import { BAJUN_EAST } from '../shared/map'
import { Y_SCALE } from '../client/render/project'

/**
 * 会随风摆的草。
 *
 * `foliage.ts` 的核心设计 claim 有两条，都只能在 node 里断言：
 *
 *   1. **草的位置钉在世界里**——摄像机移动时，同一撮草必须画在同一处。
 *      这是它不用「数组 + 环形回绕」的原因（那套对长在地上的草会漂）。
 *   2. **无状态、确定**——同一视口画两次逐条相同，重连 / 传送后立刻是对的。
 *
 * 另加两条：只产生有限几何（一条 NaN 坐标会让整撮草静默消失），
 * 以及只遍历视野内的格子（屏幕外一撮都不画）。
 *
 * `foliage.ts` 只在类型位置用 Phaser，node 里可以直接导入。
 */

interface Call { name: string; args: unknown[] }

interface RecPad {
  calls: Call[]
  clear: () => void
  fillStyle: (...a: unknown[]) => void
  lineStyle: (...a: unknown[]) => void
  lineBetween: (...a: number[]) => void
  fillRect: (...a: number[]) => void
  fillEllipse: (...a: number[]) => void
}

function makePad(): RecPad {
  const calls: Call[] = []
  const rec = (name: string) => (...args: unknown[]) => { calls.push({ name, args }) }
  return {
    calls,
    // 不清：每帧的指令要留下来比对（真实 Graphics 的 clear 由调用方管）
    clear: () => {},
    fillStyle: rec('fillStyle'),
    lineStyle: rec('lineStyle'),
    lineBetween: rec('lineBetween'),
    fillRect: rec('fillRect'),
    fillEllipse: rec('fillEllipse'),
  }
}

function drawAt(cx: number, cy: number, vw: number, vh: number): Call[] {
  const pad = makePad()
  const f = new Foliage(pad as never, BAJUN_EAST)
  f.update(16, cx, cy, vw, vh)
  return pad.calls
}

/** 一帧里所有叶片的起点（草根所在） */
function bladeRoots(calls: Call[]): string[] {
  return calls.filter((c) => c.name === 'lineBetween').map((c) => {
    const [x0, y0] = c.args as number[]
    return `${x0.toFixed(3)},${y0.toFixed(3)}`
  })
}

const VW = 1280
const VH = 720 / Y_SCALE // 视野的世界高度

describe('Foliage', () => {
  it('草的位置钉在世界里 —— 摄像机移动时同一撮草画在同一处', () => {
    const a = bladeRoots(drawAt(2400, 2400, VW, VH))
    const b = bladeRoots(drawAt(2600, 2400, VW, VH))
    const common = a.filter((p) => b.includes(p))
    // 两个视口重叠了 1080 世界像素，重叠区里的草应该原样出现在两帧里
    expect(common.length, `两帧共同的叶片数：${common.length}`).toBeGreaterThan(20)
  })

  it('同一视口画两次逐条相同 —— 无状态、确定', () => {
    expect(drawAt(2400, 2400, VW, VH)).toEqual(drawAt(2400, 2400, VW, VH))
  })

  it('只产生有限几何，且视野里确实长草', () => {
    const calls = drawAt(2400, 2400, VW, VH)
    expect(calls.length).toBeGreaterThan(0)
    for (const c of calls) {
      for (const v of c.args) {
        if (typeof v === 'number') expect(Number.isFinite(v), `${c.name} ${v}`).toBe(true)
      }
    }
  })

  it('视野外不长草 —— 只遍历视野内的格子（含一圈余量）', () => {
    const calls = drawAt(2400, 2400, VW, VH)
    // 遍历的格子区间就是 update 的那四条边界。草必须在它里面——
    // 多算一整格的话，那一格的草会落在视野外（看不见，纯浪费 blocked()）。
    const CELL = 96
    const x0 = Math.floor((2400 - VW / 2) / CELL) - 1
    const x1 = Math.floor((2400 + VW / 2) / CELL) + 1
    const y0 = Math.floor((2400 - VH / 2) / CELL) - 1
    const y1 = Math.floor((2400 + VH / 2) / CELL) + 1
    for (const c of calls) {
      if (c.name !== 'lineBetween') continue
      const [bx, by] = c.args as number[]
      const guard = 4 // 叶片根部在格内的偏移量（k*3.4*scale 最大约 2.3）
      expect(bx, `根 x ${bx}`).toBeGreaterThan(x0 * CELL - guard)
      expect(bx, `根 x ${bx}`).toBeLessThan((x1 + 1) * CELL + guard)
      const wy = by / Y_SCALE
      expect(wy, `根 y ${wy}`).toBeGreaterThan(y0 * CELL)
      expect(wy, `根 y ${wy}`).toBeLessThan((y1 + 1) * CELL)
    }
  })
})
