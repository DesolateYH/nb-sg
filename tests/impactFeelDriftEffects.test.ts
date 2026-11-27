import { describe, it, expect, vi } from 'vitest'

/**
 * 飘字播放在 Effects 层的接线：amount*131 这类乘法对极端伤害会溢出成
 * Infinity，种子一旦塌成 Infinity，damagePopDrift 就只能回 0，连击的数字
 * 全叠在一个点上。这里用真实 popDamage 抓这条链路。
 */
vi.mock('phaser', () => {
  class Point {
    constructor(public x = 0, public y = 0) {}
  }
  class Vector2 {
    constructor(public x = 0, public y = 0) {}
  }
  const Phaser = { Geom: { Point }, Math: { Vector2 } }
  return { default: Phaser, Geom: { Point }, Math: { Vector2 } }
})

import { popDamage } from '../client/render/Effects'

function makeScene() {
  const tweens: any[] = []
  const text: any = {}
  for (const m of ['setDepth', 'setText', 'setStyle', 'setOrigin', 'setPosition',
    'setAlpha', 'setScale', 'setVisible', 'setActive', 'setAngle']) {
    text[m] = () => text
  }
  const data = new Map<string, number>()
  return {
    scene: {
      data: {
        get: (k: string) => data.get(k),
        set: (k: string, v: number) => data.set(k, v),
      },
      add: { text: () => text },
      tweens: {
        add: (cfg: any) => { tweens.push(cfg) },
        killTweensOf: () => {},
      },
    },
    tweens,
  }
}

describe('popDamage 飘字散开在极端伤害下仍有效', () => {
  it('amount*131 溢出时，连续两条飘字不会因种子塌成 Infinity 而叠在一点', () => {
    const { scene, tweens } = makeScene()
    for (let i = 0; i < 2; i++) {
      popDamage(scene as never, 100, 0, Number.MAX_VALUE, '#fff', false)
    }
    // 每条飘字挂 2 条 tween，第 2 条带着 x + drift
    expect(tweens).toHaveLength(4)
    const x0 = tweens[1].x
    const x1 = tweens[3].x
    expect(Number.isFinite(x0)).toBe(true)
    expect(Number.isFinite(x1)).toBe(true)
    expect(x0).not.toBe(x1)
  })
})
