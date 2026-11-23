import { describe, it, expect } from 'vitest'
import { recordTrace, replayTrace, traceDigest } from './helpers/golden'

const run = (i: number) => ({ y: i * i })
const changed = (i: number) => ({ y: i * i + (i === 2 ? 1 : 0) })

describe('golden trace 回放基建', () => {
  it('recordTrace 逐步记下输入与输出', () => {
    const t = recordTrace([0, 1, 2], run)
    expect(t).toEqual([
      { input: 0, output: { y: 0 } },
      { input: 1, output: { y: 1 } },
      { input: 2, output: { y: 4 } },
    ])
  })

  it('同实现回放一致', () => {
    expect(replayTrace(recordTrace([0, 1, 2], run), run).ok).toBe(true)
  })

  it('实现变了能定位到第几步与输入', () => {
    const r = replayTrace(recordTrace([0, 1, 2], run), changed)
    expect(r.ok).toBe(false)
    expect(r.failingStep).toBe(2)
    expect(r.input).toBe(2)
  })

  it('eq 容差可让浮点近似实现通过', () => {
    const t = recordTrace([1, 2], (i) => ({ y: i / 3 }))
    const approx = (i: number) => ({ y: i * 0.333 })
    expect(replayTrace(t, approx).ok).toBe(false)
    expect(replayTrace(t, approx, (a, b) => Math.abs(a.y - b.y) < 1e-3).ok).toBe(true)
  })

  it('digest 稳定且能区分不同 trace', () => {
    const a = recordTrace([1, 2, 3], run)
    expect(traceDigest(a)).toBe(traceDigest(recordTrace([1, 2, 3], run)))
    expect(traceDigest(a)).not.toBe(traceDigest(recordTrace([1, 2, 4], run)))
  })

  it('空 trace 可回放且 digest 稳定', () => {
    const t = recordTrace([], run)
    expect(replayTrace(t, run).ok).toBe(true)
    expect(traceDigest(t)).toBe(traceDigest(recordTrace([], run)))
  })
})
