import { describe, it, expect } from 'vitest'
import { ServerClock } from '../client/net/ServerClock'
import { Interpolator } from '../client/net/Interpolator'
import { INTERP_DELAY_MS, TICK_DT } from '../shared/constants'

const MS = TICK_DT * 1000 // 一个 tick 多少毫秒 = 50

describe('ServerClock', () => {
  it('tick 号折算成时间轴上的毫秒，差 1 个 tick 就是 TICK_DT', () => {
    expect(ServerClock.timeOf(0)).toBe(0)
    expect(ServerClock.timeOf(1) - ServerClock.timeOf(0)).toBeCloseTo(MS, 6)
    expect(ServerClock.timeOf(100)).toBeCloseTo(100 * MS, 6)
  })

  it('没有样本时 now() 是 null —— 调用方据此退化成「用最新一帧」', () => {
    const c = new ServerClock()
    expect(c.ready).toBe(false)
    expect(c.now(1000)).toBeNull()
  })

  it('延迟恒定时估出的服务器时刻就是「tick 时刻 + 已过去的本地时间」', () => {
    const c = new ServerClock()
    const lag = 80 // 每帧都晚 80ms 到
    for (let k = 0; k < 10; k++) c.push(k, k * MS + lag)
    // 最后一帧（tick 9）在本地 9×50+80 到达，此刻服务器时刻应当就是 9×50
    expect(c.now(9 * MS + lag)).toBeCloseTo(9 * MS, 6)
    // 再往后 30ms，估计值也往后 30ms —— 时钟自己在走
    expect(c.now(9 * MS + lag + 30)).toBeCloseTo(9 * MS + 30, 6)
  })

  it('取窗口内最大的 offset，也就是延迟最低的那个样本', () => {
    const c = new ServerClock()
    // tick 0 晚 200ms（一次抖动），tick 1 晚 50ms（正常）
    c.push(0, 200)
    c.push(1, MS + 50)
    // 采用 tick 1 那个样本：offset = 50 - (50+50) = -50
    expect(c.now(MS + 50)).toBeCloseTo(MS, 6)
  })

  it('两秒没收到包，旧样本失效，now() 回到 null', () => {
    const c = new ServerClock()
    c.push(0, 0)
    expect(c.ready).toBe(true)
    expect(c.now(2500)).toBeNull()
    expect(c.sampleCount).toBe(0)
  })

  it('重连后 clear()，不拿旧链路的延迟去估新链路', () => {
    const c = new ServerClock()
    c.push(0, 0)
    c.clear()
    expect(c.now(10)).toBeNull()
  })

  it('最佳样本滑出窗口后，改用仍未过期的样本并保留边界时刻', () => {
    const c = new ServerClock()
    c.push(0, 0)
    c.push(1, 100)

    expect(c.now(2000)).toBe(2000)
    expect(c.sampleCount).toBe(2)
    expect(c.now(2001)).toBe(1951)
    expect(c.sampleCount).toBe(1)
    expect(c.ready).toBe(true)
    expect(c.now(2100)).toBe(2050)
    expect(c.now(2101)).toBeNull()
    expect(c.ready).toBe(false)
    expect(c.sampleCount).toBe(0)
  })

  it('窗口过期后收到新快照，只以恢复后的链路样本建立时钟', () => {
    const c = new ServerClock()
    c.push(0, 0)
    expect(c.now(2500)).toBeNull()

    c.push(100, 2600)

    expect(c.sampleCount).toBe(1)
    expect(c.ready).toBe(true)
    expect(c.now(2625)).toBe(ServerClock.timeOf(100) + 25)
  })

  it('非有限的 tick / localNow 不进样本 —— 一条 NaN 不该把时钟毒死', () => {
    const c = new ServerClock()
    c.push(NaN, 1000)
    c.push(0, NaN)
    expect(c.ready).toBe(false)
    expect(c.sampleCount).toBe(0)
    expect(c.now(1000)).toBeNull()
  })

  it('now() 收到非有限 localNow 时返回 null，不返回 NaN', () => {
    const c = new ServerClock()
    c.push(0, 0)
    expect(c.now(NaN)).toBeNull()
    expect(c.now(Infinity)).toBeNull()
    expect(c.now(-Infinity)).toBeNull()
  })
})

/**
 * 这一组是本轮的核心回归。
 *
 * 原来插值缓冲用**到达时刻**打时间戳，主线程一卡或链路一堵，积压的几条快照
 * 会在同一个宏任务里连续派发 —— 到达时刻几乎相同，于是几帧的运动被压进
 * 一两毫秒的时间轴，插值算出来的速度爆掉，画面上就是瞬移。
 *
 * 换成 tick 折算的时间戳之后，这种到达模式对插值结果**没有任何影响**。
 */
describe('回归：快照挤在一起到达时不该瞬移', () => {
  const frames = (tick: number, x: number) => [{ id: 'a', x, y: 0, tick }]

  it('三帧挤在同一毫秒到达，插值仍按 tick 均匀展开', () => {
    const interp = new Interpolator<{ id: string; x: number; y: number; tick: number }>()
    const clock = new ServerClock()

    // 服务端 tick 10/11/12，位置 0/100/200 —— 每 tick 走 100px。
    // 三条全在本地 1000ms 这一刻到达（就是那个「挤在一起」）
    for (let k = 0; k < 3; k++) {
      const tick = 10 + k
      interp.push(ServerClock.timeOf(tick), frames(tick, k * 100))
      clock.push(tick, 1000)
    }

    // 采样点 = 服务器时刻 − INTERP_DELAY_MS。最新的 tick 12 对应
    // 时间轴上的 600ms，减 100ms 延迟落在 500ms，正好是 tick 10 与 11 之间。
    const at = clock.now(1000)! - INTERP_DELAY_MS
    expect(at).toBeCloseTo(ServerClock.timeOf(12) - INTERP_DELAY_MS, 6)
    const [e] = interp.sample(at)
    // tick 10 在 500ms、tick 11 在 550ms，采样点恰在 tick 10 上 → x = 0
    expect(e.x).toBeCloseTo(0, 6)

    // 本地又过了 25ms（半个 tick），位置应当推进半格 = 50px。
    // **用到达时刻做时间轴的话这里会直接跳到 200** —— 那就是瞬移
    const [e2] = interp.sample(clock.now(1025)! - INTERP_DELAY_MS)
    expect(e2.x).toBeCloseTo(50, 6)
  })

  it('乱序到达（后发的先到）不会把时间轴弄反', () => {
    const clock = new ServerClock()
    // tick 5 晚到（本地 300），tick 4 更晚（本地 320）
    clock.push(5, 300)
    clock.push(4, 320)
    // offset 取最大：tick 5 那条（250 - 300 = -50）比 tick 4 那条（200 - 320 = -120）大
    expect(clock.now(320)).toBeCloseTo(ServerClock.timeOf(5) + 20, 6)
  })

  it('卡顿后连续补收超过缓冲容量的快照，仍按保留的 tick 时间轴取样', () => {
    const interp = new Interpolator<{ id: string; x: number; y: number; tick: number }>()
    const clock = new ServerClock()
    for (let tick = 1; tick <= 50; tick++) {
      interp.push(ServerClock.timeOf(tick), frames(tick, tick * 100))
      clock.push(tick, 3000)
    }

    expect(interp.bufferSize).toBe(40)
    expect(interp.sample(clock.now(3000)! - INTERP_DELAY_MS)[0].x).toBeCloseTo(4800, 6)
    expect(interp.sample(clock.now(3025)! - INTERP_DELAY_MS)[0].x).toBeCloseTo(4850, 6)
  })

  it('重连同时清空插值与时钟后，低 tick 新会话不沿用旧角色或旧时间轴', () => {
    const interp = new Interpolator<{ id: string; x: number; y: number }>()
    const clock = new ServerClock()
    interp.push(ServerClock.timeOf(1000), [{ id: 'old', x: 900, y: 0 }])
    clock.push(1000, 1000)

    interp.clear()
    clock.clear()
    expect(clock.now(2000)).toBeNull()
    expect(interp.sample(Infinity)).toEqual([])

    const first = [{ id: 'new', x: 10, y: 20 }]
    interp.push(ServerClock.timeOf(0), first)
    clock.push(0, 2100)

    expect(interp.bufferSize).toBe(1)
    expect(clock.sampleCount).toBe(1)
    expect(interp.sample(clock.now(2125)! - INTERP_DELAY_MS)).toEqual(first)
  })
})
