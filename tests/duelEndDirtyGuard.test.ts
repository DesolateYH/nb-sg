import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import type { ProfileRepository } from '../server/domain/profileRepository'
import type { SavedProfile } from '../shared/domain/player/profile'
import { addItem } from '../server/inventory'
import { handleTravel, handleUseItem } from '../server/net'
import { waystationOf } from '../shared/waystation'
import type { ProjectileState } from '../shared/types'
import { duelTeleportNotice, auditDuelTable, type DuelState } from '../shared/duel'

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

describe('传送后切磋结束 — 驿站发车与边界', () => {
  it('驿站发车同样中断切磋，并且车费照收、落点正确', () => {
    const room = new Room({ repo: repo() })
    duelPair(room)
    const a = room.players.get('a')!
    const here = waystationOf('cun')!
    const dest = waystationOf('xigu1')!
    a.x = here.x
    a.y = here.y
    a.wuzhu = 999
    a.visited = [here.id, dest.id]
    const before = a.wuzhu
    handleTravel(room, 'a', dest.id)
    expect(room.duelOf('a')).toBeNull()
    expect(room.duelOf('b')).toBeNull()
    expect(a.hp).toBe(77)
    expect(room.players.get('b')!.hp).toBe(88)
    expect(a.wuzhu).toBe(before - dest.fee)
    expect(a.x).toBe(dest.x)
    expect(a.y).toBe(dest.y)
  })

  it('对手已死亡时回城不把尸体复活', () => {
    const room = new Room({ repo: repo() })
    duelPair(room)
    const b = room.players.get('b')!
    b.dead = true
    b.hp = 0
    addItem(room.players.get('a')!, 'huichengfu', 1)
    handleUseItem(room, 'a', 0)
    expect(room.duelOf('a')).toBeNull()
    expect(room.duelOf('b')).toBeNull()
    expect(b.hp).toBe(0)
  })

  it('单边残留的切磋状态不会抛错，也能收场', () => {
    const room = new Room({ repo: repo() })
    const a = newPlayer('a', '甲', 'jianshi', room.map)
    room.addPlayer(a, ctx('a'))
    room.duels.set('a', { foeId: 'ghost', hp0: 60, remain: 5 })
    a.hp = 1
    addItem(a, 'huichengfu', 1)
    handleUseItem(room, 'a', 0)
    expect(room.duelOf('a')).toBeNull()
    expect(a.hp).toBe(60)
  })
})

describe('传送后切磋结束 — 与既有状态集成', () => {
  function proj(id: string, ownerId: string, targetId: string): ProjectileState {
    return {
      id, kind: 'baiyujian', ownerId, targetId,
      x: 0, y: 0, vx: 0, vy: 0, radius: 5, damage: 10,
      applies: [], traveled: 0, maxRange: 1000,
    }
  }

  it('回城同时清掉该人收到和发出的切磋邀战，别人的邀战不受影响', () => {
    const room = new Room({ repo: repo() })
    duelPair(room)
    room.addPlayer(newPlayer('c', '丙', 'jianshi', room.map), ctx('c'))
    room.duelInvites.set('a', 'b') // a 收到 b 的邀战
    room.duelInvites.set('c', 'a') // a 发出的邀战
    room.duelInvites.set('b', 'c') // 与 a 无关，必须留下
    addItem(room.players.get('a')!, 'huichengfu', 1)
    handleUseItem(room, 'a', 0)
    expect(room.duelInvites.has('a')).toBe(false)
    expect(room.duelInvites.has('c')).toBe(false)
    expect(room.duelInvites.get('b')).toBe('c')
  })

  it('即使不在切磋中，回城也清掉在途的切磋邀战', () => {
    const room = new Room({ repo: repo() })
    for (const id of ['a', 'b']) {
      room.addPlayer(newPlayer(id, id, 'jianshi', room.map), ctx(id))
    }
    room.duelInvites.set('a', 'b')
    room.duelInvites.set('b', 'a')
    addItem(room.players.get('a')!, 'huichengfu', 1)
    handleUseItem(room, 'a', 0)
    expect(room.duelInvites.has('a')).toBe(false)
    expect(room.duelInvites.has('b')).toBe(false)
  })

  it('传送收场把双方血量登记为待保存', () => {
    const room = new Room({ repo: repo() })
    duelPair(room)
    expect(room.saves.pendingCount()).toBe(0)
    addItem(room.players.get('a')!, 'huichengfu', 1)
    handleUseItem(room, 'a', 0)
    expect(room.saves.pendingCount()).toBe(2)
  })

  it('传送收场只清双方对射的弹丸，打第三人的继续飞', () => {
    const room = new Room({ repo: repo() })
    duelPair(room)
    room.addPlayer(newPlayer('c', '丙', 'jianshi', room.map), ctx('c'))
    room.projectiles.set('x', proj('x', 'a', 'b'))
    room.projectiles.set('y', proj('y', 'b', 'a'))
    room.projectiles.set('z', proj('z', 'a', 'c'))
    addItem(room.players.get('a')!, 'huichengfu', 1)
    handleUseItem(room, 'a', 0)
    expect(room.projectiles.has('x')).toBe(false)
    expect(room.projectiles.has('y')).toBe(false)
    expect(room.projectiles.has('z')).toBe(true)
  })

  it('传送中断切磋给双方一条带原因的提示', () => {
    const room = new Room({ repo: repo() })
    duelPair(room)
    addItem(room.players.get('a')!, 'huichengfu', 1)
    handleUseItem(room, 'a', 0)
    expect(room.events.some((e) => e.type === 'notice'
      && e.playerId === 'a' && e.text.includes('传送离开'))).toBe(true)
    expect(room.events.some((e) => e.type === 'notice'
      && e.playerId === 'b' && e.text.includes('传送离开'))).toBe(true)
    expect(duelTeleportNotice('甲')).toContain('甲')
    expect(duelTeleportNotice('甲')).toContain('切磋结束')
    expect(duelTeleportNotice('', true)).toContain('你传送离开')
  })
})

describe('传送后切磋结束 — 不变量审计', () => {
  it('切磋表审计识别互配对与孤立条目', () => {
    const good = new Map<string, DuelState>([
      ['a', { foeId: 'b', hp0: 1, remain: 1 }],
      ['b', { foeId: 'a', hp0: 1, remain: 1 }],
    ])
    expect(auditDuelTable(good)).toEqual({
      entries: 2, paired: 2, orphaned: 0, ok: true,
    })
    const bad = new Map(good)
    bad.set('c', { foeId: 'a', hp0: 1, remain: 1 })
    expect(auditDuelTable(bad).orphaned).toBe(1)
    expect(auditDuelTable(bad).ok).toBe(false)
  })

  it('传送收场不留下指向已结束双方的孤立条目', () => {
    const room = new Room({ repo: repo() })
    duelPair(room)
    room.addPlayer(newPlayer('c', '丙', 'jianshi', room.map), ctx('c'))
    room.duels.set('c', { foeId: 'a', hp0: 50, remain: 10 })
    expect(auditDuelTable(room.duels).ok).toBe(false)
    addItem(room.players.get('a')!, 'huichengfu', 1)
    handleUseItem(room, 'a', 0)
    expect(room.duels.size).toBe(0)
    expect(auditDuelTable(room.duels).ok).toBe(true)
  })

  it('残留条目值为空对象时不抛错，直接清掉', () => {
    const room = new Room({ repo: repo() })
    duelPair(room)
    room.duels.set('c', undefined as never)
    addItem(room.players.get('a')!, 'huichengfu', 1)
    handleUseItem(room, 'a', 0)
    expect(room.duels.size).toBe(0)
    expect(auditDuelTable(room.duels).ok).toBe(true)
  })

  it('幂等：连续两次回城不重复还原、落点不变', () => {
    const room = new Room({ repo: repo() })
    duelPair(room)
    const a = room.players.get('a')!
    addItem(a, 'huichengfu', 2)
    handleUseItem(room, 'a', 0)
    handleUseItem(room, 'a', 0)
    expect(room.duelOf('a')).toBeNull()
    expect(room.duelOf('b')).toBeNull()
    expect(a.hp).toBe(77)
    expect(room.players.get('b')!.hp).toBe(88)
    expect(a.x).toBe(room.map.spawnX)
    expect(a.y).toBe(room.map.spawnY)
  })

  it('对称：任意一方传送都同时解放双方', () => {
    for (const mover of ['a', 'b']) {
      const room = new Room({ repo: repo() })
      duelPair(room)
      addItem(room.players.get(mover)!, 'huichengfu', 1)
      handleUseItem(room, mover, 0)
      expect(room.duelOf('a')).toBeNull()
      expect(room.duelOf('b')).toBeNull()
      expect(room.players.get('a')!.hp).toBe(77)
      expect(room.players.get('b')!.hp).toBe(88)
    }
  })
})
