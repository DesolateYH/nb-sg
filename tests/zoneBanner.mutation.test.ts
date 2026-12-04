import { describe, expect, it, vi } from 'vitest'
import { MAP_H, MAP_W, PLAYER_R } from '../shared/constants'
import {
  BANNER_MS, EdgeWatch, HOLD_MS, ZoneBanner, ZoneWatch, atMapEdge, bannerAlpha,
} from '../client/ui/zoneBanner'

/** 变异硬化：换带时长要从头累计；撞界冷却的非有限 dt 当 0；贴墙判据的边界与两条轴；横幅 alpha 的非有限守门；横幅显隐。 */
describe('zoneBanner 变异硬化', () => {
  it('换到另一带时保持时长从头累计，不接着上一带的进度', () => {
    const z = new ZoneWatch()
    expect(z.step('bamboo', HOLD_MS)).toBe('bamboo')
    expect(z.step('creek', HOLD_MS - 1)).toBeNull()
    expect(z.step('ruins', 1)).toBeNull()
    expect(z.step('ruins', HOLD_MS)).toBe('ruins')
  })

  it('撞界冷却中给 Infinity 时长时按 0 计，不能把冷却一下子耗光', () => {
    const w = new EdgeWatch()
    expect(w.step(true, 0)).toBe(true)
    expect(w.step(true, Infinity)).toBe(false)
  })

  it('贴墙判据：恰在边界（半径 + 6px）上算贴墙，四条边各自独立判', () => {
    expect(atMapEdge(PLAYER_R + 6, 500)).toBe(true)
    expect(atMapEdge(MAP_W - PLAYER_R - 6, 500)).toBe(true)
    expect(atMapEdge(500, PLAYER_R + 6)).toBe(true)
    expect(atMapEdge(500, MAP_H - PLAYER_R - 6)).toBe(true)
    expect(atMapEdge(500, 0)).toBe(true)
    expect(atMapEdge(0, 500)).toBe(true)
    expect(atMapEdge(500, 500)).toBe(false)
  })

  it('横幅时长非有限时不显示，不能因 NaN 比较落入「显示」分支', () => {
    expect(bannerAlpha(NaN)).toBe(0)
  })

  it('横幅可见时才摆位置，透明时不动位置', () => {
    const fake = () => ({ setAlpha: vi.fn(), setPosition: vi.fn() })
    const b = Object.create(ZoneBanner.prototype) as unknown as {
      name: ReturnType<typeof fake>
      sub: ReturnType<typeof fake>
      shownAt: number
      update: (now: number, w: number, h: number) => void
    }
    b.name = fake()
    b.sub = fake()
    b.shownAt = 0
    b.update(1000, 800, 600)
    expect(b.name.setPosition).toHaveBeenCalledTimes(1)
    b.update(BANNER_MS + 5000, 800, 600)
    expect(b.name.setPosition).toHaveBeenCalledTimes(1)
  })
})
