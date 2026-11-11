import { describe, it, expect } from 'vitest'
import { AttemptLimiter } from '../server/infrastructure/attemptLimiter'
import {
  CONNECT_BURST, CONNECT_PER_SEC, JOIN_ATTEMPT_BURST, ROOM_CAPACITY,
} from '../shared/constants'

/** 假时钟：频率闸的每一条判定都跟时间有关，用真时间测等于把用例变成随机的 */
function fakeClock() {
  let t = 1_000_000
  return { now: () => t, advance: (ms: number) => { t += ms } }
}

describe('AttemptLimiter', () => {
  it('容量为零时首次尝试也拒绝，换键和等待回充都不能绕过', () => {
    const c = fakeClock()
    const lim = new AttemptLimiter({ burst: 0, perSec: 1, now: c.now })
    expect(lim.take('a')).toBe(false)
    expect(lim.take('b')).toBe(false)
    c.advance(10_000)
    lim.prune()
    expect(lim.take('a')).toBe(false)
    expect(lim.size).toBe(0)
  })

  it('第一波放行到桶容量为止，再来就拒', () => {
    const c = fakeClock()
    const lim = new AttemptLimiter({ burst: 3, perSec: 1, now: c.now })
    expect([lim.take('a'), lim.take('a'), lim.take('a')]).toEqual([true, true, true])
    expect(lim.take('a')).toBe(false)
  })

  it('按键各算各的 —— 一个地址用光了不影响另一个', () => {
    const c = fakeClock()
    const lim = new AttemptLimiter({ burst: 1, perSec: 1, now: c.now })
    expect(lim.take('a')).toBe(true)
    expect(lim.take('a')).toBe(false)
    expect(lim.take('b')).toBe(true)
  })

  it('按时间回充，而不是等一个固定窗口翻篇', () => {
    const c = fakeClock()
    const lim = new AttemptLimiter({ burst: 2, perSec: 1, now: c.now })
    lim.take('a')
    lim.take('a')
    expect(lim.take('a')).toBe(false)
    c.advance(500)
    expect(lim.take('a')).toBe(false) // 半个令牌还不够
    c.advance(500)
    expect(lim.take('a')).toBe(true)
  })

  it('回充不会超过桶容量 —— 空了一整天也不能换来一整天的量', () => {
    const c = fakeClock()
    const lim = new AttemptLimiter({ burst: 2, perSec: 1, now: c.now })
    c.advance(86_400_000)
    expect([lim.take('a'), lim.take('a'), lim.take('a')]).toEqual([true, true, false])
  })

  it('被拒不会再扣令牌 —— 撞闸的人不该被越撞越久', () => {
    const c = fakeClock()
    const lim = new AttemptLimiter({ burst: 1, perSec: 1, now: c.now })
    lim.take('a')
    for (let i = 0; i < 10; i++) expect(lim.take('a')).toBe(false)
    c.advance(1000)
    expect(lim.take('a')).toBe(true)
  })

  it('prune 只清回满的桶，正在被限的那些留着', () => {
    const c = fakeClock()
    const lim = new AttemptLimiter({ burst: 2, perSec: 1, now: c.now })
    lim.take('满') // 还剩 1，回满要 1 秒
    lim.take('空')
    lim.take('空')
    expect(lim.size).toBe(2)
    lim.prune()
    expect(lim.size).toBe(2)
    c.advance(1000)
    lim.prune()
    // 「满」已经回满，删掉它与没见过它完全等价；「空」还差 1 秒
    expect(lim.size).toBe(1)
    expect(lim.take('空')).toBe(true)
    expect(lim.take('空')).toBe(false)
  })
})

describe('默认阈值对着「同一出口地址下的合法玩家」', () => {
  it('一满房的人同时重连（房间上限 20 条）一条都不该被拒', () => {
    const c = fakeClock()
    const lim = new AttemptLimiter({ burst: CONNECT_BURST, perSec: CONNECT_PER_SEC, now: c.now })
    for (let i = 0; i < ROOM_CAPACITY; i++) {
      expect(lim.take('203.0.113.7')).toBe(true)
    }
  })

  it('这 20 个人第一次撞上 ROOM_FULL、立刻又来一轮，也还在桶里', () => {
    const c = fakeClock()
    const lim = new AttemptLimiter({ burst: CONNECT_BURST, perSec: CONNECT_PER_SEC, now: c.now })
    for (let round = 0; round < 2; round++) {
      for (let i = 0; i < ROOM_CAPACITY; i++) {
        expect(lim.take('203.0.113.7')).toBe(true)
      }
    }
  })

  it('一个角色跑完整条退避序列（31 秒内 6 次入场）不会被凭据那道闸拦下', () => {
    const c = fakeClock()
    const lim = new AttemptLimiter({ burst: JOIN_ATTEMPT_BURST, perSec: 0.2, now: c.now })
    // RECONNECT_DELAYS_MS = [1,2,4,8,16] 秒，加上第一次连接共 6 次
    for (const wait of [0, 1000, 2000, 4000, 8000, 16000]) {
      c.advance(wait)
      expect(lim.take('token-甲')).toBe(true)
    }
  })
})

describe('AttemptLimiter 对时钟回拨的健壮性', () => {
  /** 假时钟要能往回拨 —— NTP 校时、虚拟机从挂起中恢复都会让 Date.now 跳变 */
  function reversibleClock() {
    let t = 1_000_000
    return {
      now: () => t,
      advance: (ms: number) => { t += ms },
      rewind: (ms: number) => { t -= ms },
    }
  }

  it('时钟回拨不会把桶里的令牌变成负数，回拨后仍能按正常速率回充', () => {
    const c = reversibleClock()
    const lim = new AttemptLimiter({ burst: 2, perSec: 1, now: c.now })
    expect([lim.take('a'), lim.take('a')]).toEqual([true, true])
    expect(lim.take('a')).toBe(false)

    // 回拨 100 秒：旧实现会把 tokens 算成 -100，之后 100 秒内都取不到令牌
    c.rewind(100_000)
    expect(lim.take('a')).toBe(false)
    c.advance(1_000)
    expect(lim.take('a')).toBe(true)
  })

  it('回拨期间已经攒下的令牌不会被清零，仍然可以取', () => {
    const c = reversibleClock()
    const lim = new AttemptLimiter({ burst: 2, perSec: 1, now: c.now })
    expect(lim.take('a')).toBe(true) // 还剩 1 个
    c.rewind(60_000)
    // 桶里那 1 个令牌是回拨之前挣到的，不该被回拨吃掉
    expect(lim.take('a')).toBe(true)
    expect(lim.take('a')).toBe(false)
  })

  it('prune 也不会因回拨把没回满的桶误删', () => {
    const c = reversibleClock()
    const lim = new AttemptLimiter({ burst: 2, perSec: 1, now: c.now })
    lim.take('a') // 还剩 1，回满要 1 秒
    c.rewind(10_000)
    lim.prune()
    // 没回满的桶留着；删掉它与「没见过它」不等价（那会白送两个令牌）
    expect(lim.size).toBe(1)
    // 时钟追过回拨前的参考时刻之后才继续回充
    c.advance(11_000)
    lim.prune()
    expect(lim.size).toBe(0)
  })
})
