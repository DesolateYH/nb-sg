import { describe, it, expect } from 'vitest'
import { Ambient } from '../client/render/ambient'
import { Y_SCALE } from '../client/render/project'

/**
 * 飘物层（云影 + 飘尘）的回绕区间必须跟着**真实视口**走。
 *
 * `client/main.ts` 用的是 `Phaser.Scale.RESIZE`：画布等于窗口尺寸，摄像机视野
 * 跟着窗口一起变大（main.ts 的注释：「RESIZE 让画布等于窗口尺寸、摄像机视野
 * 跟着变大变小，一个像素都不浪费」）。而 `ambient.ts` 原来把回绕跨度写死成
 * 1280×720 的 1.6 倍 —— 在 2560×1440 的窗口下，飘物只铺满中间 2048×1920，
 * 屏幕左右各 256px、上下各 240px 完全没有飘尘，云影也偏在一边。
 *
 * 这里用带 `scene.scale` 的 Graphics 替身构造 Ambient，断言两件事：
 *   1. 飘物的散布范围真的按视口算（不只是「不超出」）；
 *   2. 飘物**密度**与基准视口一致，而不是把同样 54 颗摊到更大的面积上。
 */

interface Call { name: string; args: number[] }

function fakeGraphics(scale: { width: number; height: number }) {
  const calls: Call[] = []
  const rec = (name: string) => (...args: number[]) => { calls.push({ name, args }) }
  return {
    calls,
    scene: { scale },
    clear: () => {},
    fillStyle: rec('fillStyle'),
    lineStyle: rec('lineStyle'),
    fillEllipse: rec('fillEllipse'),
    fillCircle: rec('fillCircle'),
    lineBetween: rec('lineBetween'),
  }
}

const BASE_W = 1280
const BASE_H = 720
const BASE_SPAN_X = BASE_W * 1.6
const BASE_SPAN_Y = (BASE_H / Y_SCALE) * 1.6
const BASE_MOTES = 54

describe('Ambient 的回绕区间按真实视口', () => {
  it('大窗口下飘物铺满整个视口，而不是只铺中间一块', () => {
    const scale = { width: 2560, height: 1440 }
    const cloudG = fakeGraphics(scale)
    const moteG = fakeGraphics(scale)
    const cx = 2400
    const cy = 2400
    const amb = new Ambient(cloudG as never, moteG as never, cx, cy)
    amb.update(16, cx, cy)

    const xs = moteG.calls.filter((c) => c.name === 'fillEllipse').map((c) => c.args[0])
    expect(xs.length).toBeGreaterThan(0)
    const maxDx = Math.max(...xs.map((x) => Math.abs(x - cx)))
    // 基准视口的半宽是 1024。视口 2560 宽时跨度半宽应为 2048，
    // 所以一定有飘物落到 1024 之外 —— 旧写法（写死 1280×720）做不到
    expect(maxDx).toBeGreaterThan(1024)
  })

  it('飘物密度与基准视口一致 —— 否则大屏上会稀成原来的一半以下', () => {
    const scale = { width: 2560, height: 1440 }
    const cloudG = fakeGraphics(scale)
    const moteG = fakeGraphics(scale)
    const amb = new Ambient(cloudG as never, moteG as never, 2400, 2400)
    amb.update(16, 2400, 2400)

    const count = moteG.calls.filter((c) => c.name === 'fillEllipse').length
    const spanX = scale.width * 1.6
    const spanY = (scale.height / Y_SCALE) * 1.6
    const density = count / (spanX * spanY)
    const baseDensity = BASE_MOTES / (BASE_SPAN_X * BASE_SPAN_Y)
    expect(density).toBeGreaterThan(baseDensity * 0.75)
    expect(density).toBeLessThan(baseDensity * 1.3)
  })

  it('基准视口下数量与原来一致（54 颗）—— 不能顺手改掉参考视口的观感', () => {
    const scale = { width: BASE_W, height: BASE_H }
    const cloudG = fakeGraphics(scale)
    const moteG = fakeGraphics(scale)
    const amb = new Ambient(cloudG as never, moteG as never, 2400, 2400)
    amb.update(16, 2400, 2400)
    const count = moteG.calls.filter((c) => c.name === 'fillEllipse').length
    expect(count).toBe(BASE_MOTES)
  })
})
