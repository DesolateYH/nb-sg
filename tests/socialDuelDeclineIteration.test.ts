import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import * as net from '../server/net'
import { parseClientMsg } from '../shared/protocol'
import { Menu } from '../client/ui/Menu'
import { Keys } from '../client/input/Keys'
import { sfx } from '../client/audio/sfx'

const handleDuelDecline = (
  net as unknown as { handleDuelDecline?: (room: Room, playerId: string) => void }
).handleDuelDecline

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

describe('切磋邀战可以婉拒', () => {
  it('协议接受 duelDecline 消息', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'duelDecline' }))).toEqual({ t: 'duelDecline' })
  })

  it('婉拒收到的邀战：请求清掉，双方都收到通知', () => {
    const room = socialRoom(['a', 'b'])
    net.handleDuelRequest(room, 'a', 'b')
    room.events = []
    expect(room.duelInvites.get('b')).toBe('a')

    expect(typeof handleDuelDecline).toBe('function')
    handleDuelDecline!(room, 'b')

    expect(room.duelInvites.has('b')).toBe(false)
    expect(notices(room)).toEqual([
      { playerId: 'b', text: '已婉拒切磋' },
      { playerId: 'a', text: 'b 婉拒了你的切磋' },
    ])
  })

  it('只清自己收到的那封：自己发出的邀战与别人的邀战都保留', () => {
    const room = socialRoom(['a', 'b', 'c'])
    net.handleDuelRequest(room, 'a', 'b')
    net.handleDuelRequest(room, 'b', 'c')
    room.events = []

    expect(typeof handleDuelDecline).toBe('function')
    handleDuelDecline!(room, 'b')

    expect(room.duelInvites.has('b')).toBe(false)
    // clearDuelInvites('b') 会把 b→c 也删掉，那等于替 b 撤回自己的邀战
    expect(room.duelInvites.get('c')).toBe('b')
  })

  it('没有邀战时婉拒什么都不发生', () => {
    const room = socialRoom(['a', 'b'])
    expect(typeof handleDuelDecline).toBe('function')
    handleDuelDecline!(room, 'b')
    expect(notices(room)).toEqual([])
    expect(room.duelInvites.size).toBe(0)
  })

  it('躺着的人不能婉拒 —— 死人不能做社交决定', () => {
    const room = socialRoom(['a', 'b'])
    net.handleDuelRequest(room, 'a', 'b')
    room.players.get('b')!.dead = true
    room.events = []

    expect(typeof handleDuelDecline).toBe('function')
    handleDuelDecline!(room, 'b')

    expect(room.duelInvites.get('b')).toBe('a')
    expect(notices(room)).toEqual([])
    room.players.get('b')!.dead = false
    net.handleDuelAccept(room, 'b')
    expect(room.duelOf('b')?.foeId).toBe('a')
  })

  it('婉拒之后双方都没有进入切磋', () => {
    const room = socialRoom(['a', 'b'])
    net.handleDuelRequest(room, 'a', 'b')
    expect(typeof handleDuelDecline).toBe('function')
    handleDuelDecline!(room, 'b')
    net.handleDuelAccept(room, 'b')
    expect(room.duels.size).toBe(0)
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

describe('组队页的婉拒按钮', () => {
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

  it('点击「婉拒」只发 duelDecline，不发应战', () => {
    const send = vi.fn()
    new Menu(new Keys(), send)
    const button = new FakeElement()
    button.dataset.duelDecline = '1'
    const event = new Event('click', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'target', { value: button })

    body.dispatchEvent(event)

    expect(send).toHaveBeenCalledExactlyOnceWith({ t: 'duelDecline' })
  })
})
