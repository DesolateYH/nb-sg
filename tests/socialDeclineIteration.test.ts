import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import * as net from '../server/net'
import { parseClientMsg } from '../shared/protocol'
import { Menu } from '../client/ui/Menu'
import { Keys } from '../client/input/Keys'
import { sfx } from '../client/audio/sfx'

// 用命名空间取函数：红阶段它还没实现，断言会明确地挂在「不是函数」上，
// 而不是让整份测试因 import 不存在而早早编译失败。
const handlePartyDecline = (
  net as unknown as { handlePartyDecline?: (room: Room, playerId: string) => void }
).handlePartyDecline

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function socialRoom(ids: string[]): Room {
  const room = new Room()
  for (const id of ids) {
    const p = newPlayer(id, id, 'jianshi', room.map)
    room.addPlayer(p, ctx(id))
  }
  return room
}

const notices = (room: Room): { playerId: string; text: string }[] => room.events
  .filter((e) => e.type === 'notice')
  .map((e) => ({ playerId: e.playerId, text: e.text }))

describe('组队邀请可以拒绝', () => {
  it('协议接受 partyDecline 消息', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'partyDecline' }))).toEqual({ t: 'partyDecline' })
  })

  it('拒绝已收到的邀请：邀请清掉，邀请人与被邀请人都收到通知', () => {
    const room = socialRoom(['a', 'b'])
    net.handlePartyInvite(room, 'a', 'b')
    room.events = []
    expect(room.invites.get('b')).toBe('a')

    expect(typeof handlePartyDecline).toBe('function')
    handlePartyDecline!(room, 'b')

    expect(room.invites.has('b')).toBe(false)
    expect(notices(room)).toEqual([
      { playerId: 'b', text: '已拒绝组队邀请' },
      { playerId: 'a', text: 'b 拒绝了你的组队邀请' },
    ])
  })

  it('躺着的人不能拒绝 —— 邀请要留到复活后还能接受', () => {
    const room = socialRoom(['a', 'b'])
    net.handlePartyInvite(room, 'a', 'b')
    room.players.get('b')!.dead = true
    room.events = []

    expect(typeof handlePartyDecline).toBe('function')
    handlePartyDecline!(room, 'b')

    expect(room.invites.get('b')).toBe('a')
    expect(notices(room)).toEqual([])
    // 复活后同一封邀请仍然能接受
    room.players.get('b')!.dead = false
    net.handlePartyAccept(room, 'b')
    expect(room.partyOf('b')).toEqual(['a', 'b'])
  })

  it('没有邀请时拒绝什么都不发生 —— 随手点不会凭空冒出通知', () => {
    const room = socialRoom(['a', 'b'])
    expect(typeof handlePartyDecline).toBe('function')
    handlePartyDecline!(room, 'b')
    expect(notices(room)).toEqual([])
    expect(room.invites.size).toBe(0)
  })

  it('拒绝自己的邀请不影响发给别人的邀请', () => {
    const room = socialRoom(['a', 'b', 'c'])
    net.handlePartyInvite(room, 'a', 'b')
    net.handlePartyInvite(room, 'a', 'c')
    room.events = []

    expect(typeof handlePartyDecline).toBe('function')
    handlePartyDecline!(room, 'b')

    expect(room.invites.has('b')).toBe(false)
    expect(room.invites.get('c')).toBe('a')
  })
})

class FakeElement extends EventTarget {
  hidden = true
  innerHTML = ''
  value = ''
  checked = false
  disabled = false
  dataset: Record<string, string> = {}
  attributes: Record<string, string> = {}
  queries = new Map<string, FakeElement[]>()

  querySelectorAll(selector: string): FakeElement[] { return this.queries.get(selector) ?? [] }
  setAttribute(name: string, value: string): void { this.attributes[name] = value }
  closest(selector: string): FakeElement | null {
    const name = /^\[data-([\w-]+)\]$/.exec(selector)?.[1]
      ?.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())
    return name && name in this.dataset ? this : null
  }
}

describe('组队页的拒绝按钮', () => {
  let root: FakeElement
  let body: FakeElement
  let bar: FakeElement
  let close: FakeElement

  beforeEach(() => {
    root = new FakeElement()
    body = new FakeElement()
    bar = new FakeElement()
    close = new FakeElement()
    const nodes: Record<string, FakeElement> = {
      menu: root, 'menu-body': body, taskbar: bar, 'menu-close': close,
    }
    vi.stubGlobal('document', { getElementById: (id: string) => nodes[id] })
    vi.stubGlobal('localStorage', { getItem: () => null, setItem() {} })
    vi.spyOn(sfx, 'play').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('点击「拒绝」只发 partyDecline，不发接受或退队', () => {
    const send = vi.fn()
    new Menu(new Keys(), send)
    const button = new FakeElement()
    button.dataset.partyDecline = '1'
    const event = new Event('click', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'target', { value: button })

    body.dispatchEvent(event)

    expect(send).toHaveBeenCalledExactlyOnceWith({ t: 'partyDecline' })
  })
})
