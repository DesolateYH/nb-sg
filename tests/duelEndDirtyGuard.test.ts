import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import type { ProfileRepository } from '../server/domain/profileRepository'
import type { SavedProfile } from '../shared/domain/player/profile'
import { addItem } from '../server/inventory'
import { handleUseItem } from '../server/net'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function repo(): ProfileRepository {
  return { load: () => null, save: () => {} }
}

describe('切磋结束的存档标记', () => {
  it('结束切磋时把双方恢复后的血量登记为待保存', () => {
    const room = new Room({ repo: repo() })
    for (const id of ['a', 'b']) {
      const p = newPlayer(id, '甲', 'jianshi', room.map)
      room.addPlayer(p, ctx(id))
    }
    room.duels.set('a', { foeId: 'b', hp0: 77, remain: 10 })
    room.duels.set('b', { foeId: 'a', hp0: 88, remain: 10 })
    room.players.get('a')!.hp = 1
    room.players.get('b')!.hp = 1

    expect(room.saves.pendingCount()).toBe(0)
    room.endDuel('a')
    expect(room.players.get('a')!.hp).toBe(77)
    expect(room.players.get('b')!.hp).toBe(88)
    expect(room.saves.pendingCount()).toBe(2)
  })
})

describe('传送后切磋结束', () => {
  function duelPair(room: Room): void {
    for (const id of ['a', 'b']) {
      const p = newPlayer(id, id === 'a' ? '甲' : '乙', 'jianshi', room.map)
      room.addPlayer(p, ctx(id))
    }
    room.duels.set('a', { foeId: 'b', hp0: 77, remain: 10 })
    room.duels.set('b', { foeId: 'a', hp0: 88, remain: 10 })
    room.players.get('a')!.hp = 1
    room.players.get('b')!.hp = 1
  }

  it('回城符中断进行中的切磋：双方回血、切磋表清空', () => {
    const room = new Room({ repo: repo() })
    duelPair(room)
    addItem(room.players.get('a')!, 'huichengfu', 1)
    handleUseItem(room, 'a', 0)
    expect(room.duelOf('a')).toBeNull()
    expect(room.duelOf('b')).toBeNull()
    expect(room.players.get('a')!.hp).toBe(77)
    expect(room.players.get('b')!.hp).toBe(88)
    expect(room.events.some(
      (e) => e.type === 'notice' && e.text.includes('切磋结束'),
    )).toBe(true)
  })
})
