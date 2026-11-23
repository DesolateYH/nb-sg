import { describe, it, expect } from 'vitest'
import { Room } from '../server/room'
import { attachConnection } from '../server/net'
import { FakeWebSocket, join, sendMsg } from './net.testkit'
// 测试里写死上限，避免用待测常量自己断言自己
const BURST = 30

function setup() {
  const room = new Room()
  const ws = new FakeWebSocket()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  attachConnection(room, ws as any)
  join(ws)
  return { room, ws }
}

describe('动作消息的通用频率闸', () => {
  it('超过上限的 gather 消息被丢弃，不能靠刷消息放大全房广播', () => {
    const { room, ws } = setup()
    const n = BURST + 40
    for (let i = 0; i < n; i++) sendMsg(ws, { t: 'gather', id: 'zhusun1' })
    const notices = room.events.filter((e) => e.type === 'notice')
    expect(notices.length).toBeLessThanOrEqual(BURST)
    expect(notices.length).toBeGreaterThan(0)
  })

  it('合法规模的连续操作照常全部处理', () => {
    const { room, ws } = setup()
    for (let i = 0; i < 5; i++) sendMsg(ws, { t: 'gather', id: 'zhusun1' })
    const notices = room.events.filter((e) => e.type === 'notice')
    expect(notices).toHaveLength(5)
  })
})
