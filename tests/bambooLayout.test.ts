import { describe, it, expect } from 'vitest'
import { bambooCulms } from '../client/render/bambooLayout'
import { Y_SCALE } from '../client/render/project'

/** 和渲染层同一套确定式 LCG，测试要可复现 */
function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const X = 1000
const Y = 800
const R = 34
const H = 60

function culms(seed = 4093) {
  return bambooCulms(X, Y, R, H, makeRng(seed))
}

describe('bambooCulms', () => {
  it('一丛至少六根 —— 三四根读起来是几根棍，不是一丛', () => {
    for (const seed of [1, 77, 4093, 20260824]) {
      expect(culms(seed).length).toBeGreaterThanOrEqual(6)
    }
  })

  it('按纵深从后到前排好序 —— 顺序错了后面的杆会画在前面的杆之上', () => {
    const cs = culms()
    for (let i = 1; i < cs.length; i++) {
      expect(cs[i].by).toBeGreaterThanOrEqual(cs[i - 1].by)
      expect(cs[i].depth).toBeGreaterThan(cs[i - 1].depth)
    }
  })

  it('depth 铺满 0..1 —— 最后那根一定最暗，最前那根一定最亮', () => {
    const cs = culms()
    expect(cs[0].depth).toBe(0)
    expect(cs[cs.length - 1].depth).toBe(1)
  })

  it('越靠前的杆越粗 —— 空气透视，也是纵深的主要线索', () => {
    const cs = culms()
    for (let i = 1; i < cs.length; i++) {
      expect(cs[i].hw).toBeGreaterThan(cs[i - 1].hw)
    }
  })

  it('杆底散布在丛心 ±0.55r 之内 —— 撒满整个 r 会让外圈的杆长在丛外面', () => {
    for (const c of culms()) {
      expect(Math.abs(c.bx - X)).toBeLessThanOrEqual(R * 0.55 + 1e-9)
    }
  })

  it('足迹是扁的 —— 纵向散布范围比横向窄，一丛竹子在地上就是这样', () => {
    // 断言的是**上界**而不是这一次抽样的极值：样本只有六七根，
    // 抽样极值哪边大是随机的，那样的断言会偶发失败
    for (const seed of [1, 77, 4093]) {
      for (const c of culms(seed)) {
        // by 已经过 screenY，反算回世界 y
        expect(Math.abs(c.by / Y_SCALE - Y)).toBeLessThanOrEqual(R * 0.425 + 1e-9)
      }
    }
  })

  it('杆不是齐头的 —— 一样高读起来像栅栏', () => {
    const hs = culms().map((c) => c.h)
    expect(new Set(hs.map((h) => Math.round(h))).size).toBeGreaterThan(3)
  })

  it('高度都是正的，且不超过 h 的 1.2 倍', () => {
    for (const c of culms()) {
      expect(c.h).toBeGreaterThan(0)
      expect(c.h).toBeLessThan(H * 1.2)
    }
  })

  it('倾斜是双向的 —— 全往一边倒读起来是被风吹趴了', () => {
    const leans = culms().map((c) => c.lean)
    expect(leans.some((l) => l > 0)).toBe(true)
    expect(leans.some((l) => l < 0)).toBe(true)
  })

  it('同一 seed 给同一丛 —— 场景每次打开必须长得一样', () => {
    expect(culms(555)).toEqual(culms(555))
  })

  it('不同 seed 给不同的丛', () => {
    expect(culms(1)).not.toEqual(culms(2))
  })

  it('新竹是少数 —— 掺一两根提色，全是新竹就成了一片黄', () => {
    let young = 0
    let total = 0
    for (let seed = 1; seed <= 30; seed++) {
      for (const c of culms(seed)) {
        total++
        if (c.young) young++
      }
    }
    expect(young).toBeGreaterThan(0)
    expect(young / total).toBeLessThan(0.45)
  })
})
