import { describe, it, expect } from 'vitest'
import { Room } from '../server/room'
import { attachConnection } from '../server/net'
import { FakeWebSocket, join, sendMsg } from './net.testkit'

function setup() {
  const room = new Room()
  const ws = new FakeWebSocket()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  attachConnection(room, ws as any)
  join(ws)
  const id = (ws.last() as { playerId: string }).playerId
  return { room, ws, id }
}

function warnCount(room: Room): number {
  return room.events.filter((e) => e.type === 'notice'
    && (e as { text: string }).text.includes('说话太快')).length
}

describe('聊天冷却提示的广播放大', () => {
  it('冷却期间连发多条只提示一次，不给全房刷出 N 条 notice', () => {
    const { room, ws } = setup()
    sendMsg(ws, { t: 'chat', text: '第一句' })
    for (let i = 0; i < 8; i++) sendMsg(ws, { t: 'chat', text: `刷屏${i}` })
    expect(warnCount(room)).toBe(1)
  })

  it('下一个冷却窗口的第一次被拦消息仍然会提示', () => {
    const { room, ws, id } = setup()
    sendMsg(ws, { t: 'chat', text: '第一句' })
    sendMsg(ws, { t: 'chat', text: '刷屏' })
    expect(warnCount(room)).toBe(1)
    room.events.length = 0
    // 冷却结束（真实路径由 refillBudgets 每 tick 递减）
    const c = room.clients.get(id)!
    c.chatCooldown = 0
    sendMsg(ws, { t: 'chat', text: '第二句' })
    sendMsg(ws, { t: 'chat', text: '又刷' })
    expect(warnCount(room)).toBe(1)
  })
})
