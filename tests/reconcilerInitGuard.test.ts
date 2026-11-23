import { describe, it, expect } from 'vitest'
import { Reconciler } from '../client/net/Reconciler'
import { maxHpFor } from '../shared/classes'
import { CENTER_X, CENTER_Y } from '../shared/constants'
import { emptyEquipped } from '../shared/equip'
import { emptyStats } from '../shared/stats'
import type { PlayerState } from '../shared/types'

function mk(over: Partial<PlayerState> = {}): PlayerState {
  const hp = maxHpFor('jianshi', 1)
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi', visited: ['cun'],
    x: CENTER_X, y: CENTER_Y, vx: 0, vy: 0, facing: 0,
    hp, maxHp: hp, level: 1, exp: 0, wuzhu: 0,
    inventory: [], equipped: emptyEquipped(), bounty: null, stats: emptyStats(),
    combat: 0, regenAcc: 0, moveTarget: null, path: [], targetId: null,
    castTarget: null, castSlot: -1, attackCd: 0, skillCds: [0, 0, 0, 0, 0, 0, 0],
    statuses: [], castRemain: 0, respawn: 0, dead: false, anim: 'idle',
    ...over,
  }
}

describe('Reconciler.init 的首帧基准守门', () => {
  it('首帧带 NaN 坐标/生命与无限朝向后，本地基准仍全部有限', () => {
    const r = new Reconciler()
    r.init(mk({ x: NaN, y: Infinity, hp: NaN, facing: Infinity, vx: NaN, vy: NaN }))
    expect(Number.isFinite(r.local.x)).toBe(true)
    expect(Number.isFinite(r.local.y)).toBe(true)
    expect(Number.isFinite(r.local.hp)).toBe(true)
    expect(Number.isFinite(r.local.facing)).toBe(true)
    expect(Number.isFinite(r.local.vx)).toBe(true)
    expect(Number.isFinite(r.local.vy)).toBe(true)
  })

  it('首帧的坏 moveTarget / targetId 被收敛，不会把 NaN 落点留在本地', () => {
    const r = new Reconciler()
    r.init(mk({ moveTarget: { x: NaN, y: 0 }, targetId: 42 as never }))
    expect(r.local.moveTarget).toBeNull()
    expect(r.local.targetId).toBeNull()
    expect(r.local.path).toEqual([])
  })

  it('合法首帧逐位不变', () => {
    const p = mk()
    const r = new Reconciler()
    r.init(p)
    expect(r.local.x).toBe(CENTER_X)
    expect(r.local.y).toBe(CENTER_Y)
    expect(r.local.hp).toBe(maxHpFor('jianshi', 1))
    expect(r.local.facing).toBe(0)
  })
})
