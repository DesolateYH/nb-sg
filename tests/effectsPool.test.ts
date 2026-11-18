import { describe, it, expect, vi } from 'vitest'

/**
 * 特效对象池的场景重启回归。
 *
 * 池按 Scene 实例存 WeakMap。Phaser 的 Scene.restart() 复用同一个实例，
 * 却在 shutdown 时销毁它全部 GameObject —— 池里若还留着那些已销毁对象，
 * 重进游戏后会借到死对象（setVisible 无效），而 fx*Live 上限也没复位，
 * 从此再画不出火花 / 飘字。
 */
vi.mock('phaser', () => {
  class Point { constructor(public x = 0, public y = 0) {} }
  class Vector2 { constructor(public x = 0, public y = 0) {} }
  const Phaser = { Geom: { Point }, Math: { Vector2 } }
  return { default: Phaser, Geom: { Point }, Math: { Vector2 } }
})

import { disposeFxPool, playHitSpark } from '../client/render/Effects'

function makeScene() {
  const graphics: any[] = []
  const tweens: any[] = []
  const data = new Map<string, number>()
  const mkGfx = () => {
    const g: any = { destroyed: false }
    for (const m of [
      'clear', 'setVisible', 'setActive', 'setAlpha', 'setScale', 'setPosition',
      'setDepth', 'lineStyle', 'lineBetween', 'strokeEllipse',
    ]) g[m] = () => g
    g.destroy = () => { g.destroyed = true }
    return g
  }
  return {
    scene: {
      data: {
        get: (k: string) => data.get(k),
        set: (k: string, v: number) => data.set(k, v),
      },
      add: {
        graphics: () => { const g = mkGfx(); graphics.push(g); return g },
        text: () => { throw new Error('本用例只用到 Graphics 池') },
      },
      tweens: {
        add: (cfg: any) => { tweens.push(cfg) },
        killTweensOf: () => {},
      },
    },
    graphics,
    tweens,
    data,
  }
}

describe('Effects 对象池跨场景重启', () => {
  it('disposeFxPool 清掉已销毁对象与 live 计数，重进后能借到全新 Graphics', () => {
    const { scene, graphics, tweens, data } = makeScene()

    playHitSpark(scene as never, 0, 0, 0xffffff, false)
    expect(graphics).toHaveLength(1)
    // tween 完成 → 归还池
    tweens[0].onComplete()
    expect(data.get('fxGfxLive')).toBe(1)

    // 场景 shutdown：Phaser 销毁了这一个 GameObject，但池还抓着它
    graphics[0].destroyed = true

    disposeFxPool(scene as never)
    expect(data.get('fxGfxLive') ?? 0).toBe(0)

    playHitSpark(scene as never, 0, 0, 0xffffff, false)
    expect(graphics).toHaveLength(2)
    expect(graphics[1].destroyed).toBe(false)
  })
})
