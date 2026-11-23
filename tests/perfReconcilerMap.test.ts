import { describe, it, expect, vi, afterEach } from 'vitest'
import { Reconciler } from '../client/net/Reconciler'
import { newPlayer } from '../server/room'
import { BAJUN_EAST } from '../shared/map'

/**
 * 性能：reconcile 每 tick 都 new Map(this.marks.map(m => [m.seq, m]))，
 * 先造一条元组数组再填表。直接 for..of 填表，少一次每帧数组分配。
 */
afterEach(() => vi.restoreAllMocks())

describe('Reconciler.reconcile 不造 marksBySeq 中间数组', () => {
  it('和解一次少一次 map：没有 marks 那条元组中间数组', () => {
    const recon = new Reconciler()
    recon.init(newPlayer('u', 'u', 'jianshi', BAJUN_EAST))
    const net = {
      x: 100, y: 100, vx: 0, vy: 0, facing: 0, hp: 100, maxHp: 100,
      level: 1, statuses: [], dead: false, respawn: 0,
    } as never
    const self = {
      exp: 0, wuzhu: 0, attackCd: 0, skillCds: [], castRemain: 0,
      inventory: [], equipped: {}, bounty: null, visited: [], stats: {},
      targetId: null, moveTarget: null,
    } as never
    const spy = vi.spyOn(Array.prototype, 'map')
    recon.reconcile(net, self, 0, BAJUN_EAST, null)
    expect(spy).toHaveBeenCalledTimes(5) // 旧代码 6 次：多一条 marks.map
    expect(recon.local.x).toBe(100)
  })
})
