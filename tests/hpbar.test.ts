import { describe, it, expect } from 'vitest'
import { DRAIN_PER_S, hpColor, stepLag } from '../client/render/hpbar'

function ch(c: number): [number, number, number] {
  return [(c >> 16) & 0xff, (c >> 8) & 0xff, c & 0xff]
}

describe('hpColor', () => {
  it('满血是绿的，见血是红的', () => {
    const [fr, fg] = ch(hpColor(1))
    expect(fg).toBeGreaterThan(fr)
    const [zr, zg] = ch(hpColor(0))
    expect(zr).toBeGreaterThan(zg)
  })

  it('是连续的 —— 上一版在 30% 那一帧从绿突变成红', () => {
    let maxJump = 0
    let prev = ch(hpColor(0))
    for (let i = 1; i <= 200; i++) {
      const cur = ch(hpColor(i / 200))
      for (let k = 0; k < 3; k++) maxJump = Math.max(maxJump, Math.abs(cur[k] - prev[k]))
      prev = cur
    }
    expect(maxJump).toBeLessThan(6)
  })

  it('红那一段占得窄、来得晚 —— 玩家对「快死了」比「掉了一点」敏感', () => {
    // 红色分量随血量下降而上升，且 25% 以下才明显偏红
    const redness = (r: number): number => {
      const [rr, gg] = ch(hpColor(r))
      return rr - gg
    }
    expect(redness(0.1)).toBeGreaterThan(redness(0.4))
    expect(redness(0.4)).toBeGreaterThan(redness(0.8))
    // 55% 以上一律是纯绿，不该开始发黄
    expect(hpColor(0.7)).toBe(hpColor(1))
  })

  it('超出 0..1 被夹住 —— 血量算出负数时不该翻色', () => {
    expect(hpColor(-3)).toBe(hpColor(0))
    expect(hpColor(9)).toBe(hpColor(1))
  })
})

describe('stepLag', () => {
  it('首帧直接取当前血量 —— 否则新出现的目标会从满血「掉」下来', () => {
    expect(stepLag(NaN, 0.3, 16)).toBe(0.3)
    expect(stepLag(undefined as unknown as number, 0.3, 16)).toBe(0.3)
  })

  it('掉血时按固定速率退', () => {
    // 1 秒退 DRAIN_PER_S
    expect(stepLag(1, 0, 1000)).toBeCloseTo(1 - DRAIN_PER_S, 9)
  })

  it('退到当前血量就停，不会退过头', () => {
    expect(stepLag(0.5, 0.45, 1000)).toBe(0.45)
    expect(stepLag(0.5, 0.45, 5000)).toBe(0.45)
  })

  it('回血立刻跟上 —— 慢慢涨反而看起来像在掉血', () => {
    expect(stepLag(0.2, 0.9, 16)).toBe(0.9)
  })

  it('血量不变时残影也不动', () => {
    expect(stepLag(0.6, 0.6, 16)).toBe(0.6)
  })

  it('残影永远不小于当前血量 —— 小了就会在血条右端露出一段底色', () => {
    let lag = 1
    for (let i = 0; i < 200; i++) {
      lag = stepLag(lag, 0.37, 16)
      expect(lag).toBeGreaterThanOrEqual(0.37)
    }
    expect(lag).toBeCloseTo(0.37, 9)
  })

  it('掉帧时不会跳过 —— 一大步和多小步退到同一处', () => {
    let many = 1
    for (let i = 0; i < 10; i++) many = stepLag(many, 0, 100)
    expect(stepLag(1, 0, 1000)).toBeCloseTo(many, 9)
  })

  it('连续受击时残影一直落在后面，读得出还在掉', () => {
    let lag = 1
    let hp = 1
    for (let i = 0; i < 5; i++) {
      hp -= 0.15
      lag = stepLag(lag, hp, 60)
      expect(lag).toBeGreaterThan(hp)
    }
  })

  it('dtMs 非有限或负数不退负 —— 负数会让残影比血条还宽', () => {
    expect(stepLag(1, 0, NaN)).toBe(1)
    expect(stepLag(1, 0, -1000)).toBe(1)
    expect(stepLag(1, 0, -Infinity)).toBe(1)
  })

  it('dtMs +Infinity 按长帧处理 —— 直接退到当前血量', () => {
    expect(stepLag(1, 0, Infinity)).toBe(0)
  })

  it('ratio 非有限时残影不动 —— NaN 会污染下一次的比较', () => {
    expect(stepLag(1, NaN, 16)).toBe(1)
    expect(stepLag(0.4, Infinity, 16)).toBe(0.4)
  })

  it('首帧两个都坏时按空处理 —— 残影不能是 NaN 存进 g 的 data', () => {
    expect(stepLag(NaN, NaN, 16)).toBe(0)
  })

  it('残影夹在 0..1 —— 坏掉的 lag（>1 或 <0）退化后也不出界', () => {
    expect(stepLag(2, 0.5, 16)).toBeCloseTo(1 - DRAIN_PER_S * 0.016, 9)
    expect(stepLag(-3, 0.5, 16)).toBe(0.5)
  })
})
