import { describe, it, expect } from 'vitest'
import { ClockJumpJournal } from '../server/infrastructure/clockJumpStats'
import { ConnectionWatch } from '../server/infrastructure/connectionWatch'
import type { ClockSample } from '../server/infrastructure/clockDiscipline'

function jump(kind: ClockSample['kind'], shift: number, wall: number): ClockSample {
  return { wall, kind, shift, wallDelta: shift, monoDelta: 0 }
}

describe('ClockJumpJournal 时钟跳变台账', () => {
  it('累计前跳 / 回拨次数与平移总量，普通采样不入账', () => {
    const j = new ClockJumpJournal()
    j.note(jump('none', 0, 1))
    j.note(jump('forward', 45_000, 2))
    j.note(jump('backward', -300_000, 3))
    expect(j.forwardCount).toBe(1)
    expect(j.backwardCount).toBe(1)
    expect(j.totalShiftMs).toBe(-255_000)
    expect(j.rows()).toHaveLength(2)
  })

  it('文案汇总由台账派生，负数平移也读得懂', () => {
    const j = new ClockJumpJournal()
    j.note(jump('forward', 45_000, 2))
    j.note(jump('backward', -300_000, 3))
    expect(j.summaryText()).toBe('时钟守门：前跳 1 次 / 回拨 1 次 / 累计平移 -255.0s')
  })

  it('零跳变时有可读的初始文案', () => {
    expect(new ClockJumpJournal().summaryText()).toBe(
      '时钟守门：前跳 0 次 / 回拨 0 次 / 累计平移 0.0s',
    )
  })

  it('有界缓冲只留最近 N 条，避免长时间运行内存无界增长', () => {
    const j = new ClockJumpJournal(3)
    for (let i = 1; i <= 5; i++) j.note(jump('forward', i, i))
    expect(j.rows()).toHaveLength(3)
    expect(j.rows().map((r) => r.wall)).toEqual([3, 4, 5])
  })

  it('reset 清空全部累计', () => {
    const j = new ClockJumpJournal()
    j.note(jump('backward', -1_000, 1))
    j.reset()
    expect(j.rows()).toEqual([])
    expect(j.totalShiftMs).toBe(0)
    expect(j.forwardCount).toBe(0)
    expect(j.backwardCount).toBe(0)
  })
})

describe('ClockJumpJournal 与 ConnectionWatch 联动', () => {
  it('前跳触发一次回调，正常扫描不触发', () => {
    let wall = 1_000_000
    let mono = 100
    const journal = new ClockJumpJournal()
    const watch = new ConnectionWatch({
      now: () => wall,
      monotonicNow: () => mono,
      onClockJump: (e) => journal.note(jump(e.kind, e.shift, e.wall)),
      pingIntervalMs: 10_000, pongTimeoutMs: 30_000, joinDeadlineMs: 10_000,
      sendBufferMax: 64 * 1024, slowGraceMs: 3_000, closeGraceMs: 1_000,
    })
    const ws = {
      readyState: 1, bufferedAmount: 0, terminated: false,
      ping() {}, close() {}, terminate() { this.terminated = true },
    }
    watch.add(ws, { onExpire: () => {} })
    watch.markJoined(ws)
    watch.sweep()
    expect(journal.rows()).toHaveLength(0)
    wall += 45_000
    watch.sweep()
    expect(journal.forwardCount).toBe(1)
    expect(journal.totalShiftMs).toBe(45_000)
  })

  it('记账回调抛错时不吞掉期限平移，也不把异常带进扫描', () => {
    let wall = 1_000_000
    let mono = 100
    const watch = new ConnectionWatch({
      now: () => wall,
      monotonicNow: () => mono,
      onClockJump: () => { throw new Error('journal down') },
      pingIntervalMs: 10_000, pongTimeoutMs: 30_000, joinDeadlineMs: 10_000,
      sendBufferMax: 64 * 1024, slowGraceMs: 3_000, closeGraceMs: 1_000,
    })
    const ws = {
      readyState: 1, bufferedAmount: 0, terminated: false,
      ping() {}, close() {}, terminate() { this.terminated = true },
    }
    watch.add(ws, { onExpire: () => {} })
    watch.markJoined(ws)
    wall += 45_000
    expect(() => watch.sweep()).not.toThrow()
    expect(ws.terminated).toBe(false)
    expect(watch.size).toBe(1)
    // 期限确实平移了：跳变之后按单调时间再走 10 秒才发第一次 ping
    wall += 10_000
    mono += 10_000
    expect(() => watch.sweep()).not.toThrow()
    expect(ws.terminated).toBe(false)
  })
})
