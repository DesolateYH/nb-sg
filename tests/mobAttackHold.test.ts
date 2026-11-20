import { describe, it, expect } from 'vitest'
import { ATTACK_HOLD_MS, attackHoldOf } from '../client/render/mobStage'

/**
 * 怪的出招是一次性事件：服务端只在出招那一个子步把 anim 设成 attack，
 * 下一个子步（CD 还没走完）就回到 idle。快照频率低于模拟频率时客户端
 * 根本收不到那一帧，动作就消失了。这里把 attack 保持一个最短窗口，
 * 同时给出一次性的 strike 触发点，让挥击曲线有起算时刻。
 *
 * ATTACK_HOLD_MS 是 demo 自创的表现参数，不改服务端 CD 与伤害。
 */
describe('attackHoldOf —— 怪出招保持一个可见窗口', () => {
  it('attack 的上升沿触发一次 strike，并保持到窗口结束', () => {
    const h = attackHoldOf('attack', 'idle', 1000, 0)
    expect(h).toEqual({ action: 'attack', strike: true, until: 1000 + ATTACK_HOLD_MS })

    const mid = attackHoldOf('run', 'attack', 1000 + ATTACK_HOLD_MS / 2, h.until)
    expect(mid).toEqual({ action: 'attack', strike: false, until: h.until })

    const after = attackHoldOf('run', 'attack', 1000 + ATTACK_HOLD_MS + 1, h.until)
    expect(after).toEqual({ action: 'run', strike: false, until: 0 })
  })

  it('连续 attack 只在第一次 strike，不会风车一样反复挥', () => {
    expect(attackHoldOf('attack', 'attack', 1100, 1000 + ATTACK_HOLD_MS).strike).toBe(false)
    const again = attackHoldOf('attack', 'idle', 2000, 0)
    expect(again.strike).toBe(true)
  })

  it('起手与死亡打断保持，不留僵尸攻击动作', () => {
    const h = attackHoldOf('attack', 'idle', 1000, 0)
    expect(attackHoldOf('cast', 'attack', 1050, h.until)).toEqual({
      action: 'cast', strike: false, until: 0,
    })
    expect(attackHoldOf('dead', 'attack', 1050, h.until)).toEqual({
      action: 'dead', strike: false, until: 0,
    })
  })

  it('非有限时间戳/窗口与退化 holdMs 不产出 NaN 或永生', () => {
    for (const now of [NaN, Infinity, -Infinity]) {
      const h = attackHoldOf('attack', 'idle', now, 0)
      expect(Number.isFinite(h.until)).toBe(true)
      expect(h.strike).toBe(true)
    }
    for (const until of [NaN, Infinity]) {
      const h = attackHoldOf('run', 'attack', 1000, until)
      expect(h.action).toBe('run')
    }
    for (const ms of [0, -1, NaN, Infinity]) {
      const h = attackHoldOf('attack', 'idle', 1000, 0, ms)
      expect(h.until).toBe(1000 + ATTACK_HOLD_MS)
    }
  })
})
