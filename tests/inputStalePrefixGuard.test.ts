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

describe('输入批次的去重与配额', () => {
  it('过期的 seq 不占配额，新鲜命令不会被同批的旧包饿死', () => {
    const { room, ws, id } = setup()
    sendMsg(ws, { t: 'input', inputs: [{ seq: 1, cmd: null }] })
    const c = room.clients.get(id)!
    // 只够两条输入：同批里第一条是已经收过的旧 seq
    c.inputBudget = 2
    c.cmdBudget = 10
    sendMsg(ws, {
      t: 'input',
      inputs: [
        { seq: 1, cmd: null },
        { seq: 2, cmd: null },
        { seq: 3, cmd: null },
      ],
    })
    expect(c.inputQueue.map((i) => i.seq)).toEqual([1, 2, 3])
    expect(c.inputBudget).toBe(0)
  })

  it('合法批次逐位不变', () => {
    const { room, ws, id } = setup()
    sendMsg(ws, { t: 'input', inputs: [{ seq: 1, cmd: null }, { seq: 2, cmd: null }] })
    expect(room.clients.get(id)!.inputQueue.map((i) => i.seq)).toEqual([1, 2])
  })
})
