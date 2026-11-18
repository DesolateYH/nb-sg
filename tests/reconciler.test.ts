import { describe, it, expect, beforeEach } from 'vitest'
import { Reconciler } from '../client/net/Reconciler'
import { BAJUN_EAST } from '../shared/map'
import { CLASSES, attackCdFor, attackRangeOf, castTimeOf, maxHpFor } from '../shared/classes'
import { CENTER_X, CENTER_Y, SIM_DT } from '../shared/constants'
import { clonePlayer, stepPlayer, type StepCtx } from '../shared/sim'
import { applyStatus, type StatusInstance } from '../shared/status'
import type { Command, Input, PlayerState } from '../shared/types'
import type { PlayerNet, SelfNet, StatusNet } from '../shared/protocol'
import { emptyEquipped } from '../shared/equip'
import { emptyStats } from '../shared/stats'

const MAP = BAJUN_EAST

function mkPlayer(): PlayerState {
  const c = CLASSES.jianshi
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi', visited: ['cun'],
    x: CENTER_X, y: CENTER_Y, vx: 0, vy: 0, facing: 0,
    hp: maxHpFor('jianshi', 1), maxHp: maxHpFor('jianshi', 1), level: 1, exp: 0, wuzhu: 0,
    inventory: [],
  equipped: emptyEquipped(),
  bounty: null,
  stats: emptyStats(),
  combat: 0,
  regenAcc: 0,
    moveTarget: null, path: [], targetId: null, castTarget: null, castSlot: -1,
    attackCd: 0, skillCds: [0,0,0,0,0,0,0], statuses: [], castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
  }
}

const CTX: StepCtx = {
  dt: SIM_DT, map: MAP, speed: CLASSES.jianshi.speed,
  attackCd: attackCdFor('jianshi', 1), attackRange: attackRangeOf('jianshi'),
  rangeSlack: 0,
  targetPos: null,
}

function mkInput(seq: number, cmd: Command | null = null): Input {
  return { seq, cmd }
}

function toNet(p: PlayerState): PlayerNet {
  return {
    id: p.id, nickname: p.nickname, cls: p.cls,
    x: p.x, y: p.y, vx: p.vx, vy: p.vy, facing: p.facing,
    hp: p.hp, maxHp: p.maxHp, level: p.level, kills: p.stats.kills,
    anim: p.anim, dead: p.dead, respawn: p.respawn,
    statuses: p.statuses.map((s) => ({ id: s.id, remain: s.remain, mag: s.mag, stacks: s.stacks })),
  }
}

function toSelf(p: PlayerState, over: Partial<SelfNet> = {}): SelfNet {
  return {
    exp: p.exp, expNext: 100, wuzhu: p.wuzhu, visited: p.visited,
    attackCd: p.attackCd, skillCds: [...p.skillCds], castRemain: p.castRemain,
    inventory: p.inventory,
    equipped: { ...p.equipped },
    bounty: p.bounty,
    stats: p.stats,
    party: [],
    invitedBy: null,
    duelFoe: null,
    duelInvitedBy: null,
    targetId: p.targetId,
    moveTarget: p.moveTarget ? { ...p.moveTarget } : null,
    ...over,
  }
}

/** 独立跑一遍权威模拟，作为对照组 */
function authoritative(from: PlayerState, inputs: Input[]): PlayerState {
  const p = clonePlayer(from)
  for (const inp of inputs) stepPlayer(p, inp.cmd, CTX)
  return p
}

/** 让不该被预测写入的边界数据在发生共享写入时直接报错。 */
function freezeTree(value: unknown): void {
  if (value === null || typeof value !== 'object') return
  for (const child of Object.values(value)) freezeTree(child)
  Object.freeze(value)
}

/** 这个落点要绕过中心村东南角块，所以路径必然是多段的 */
const FAR: Command = { type: 'moveTo', x: CENTER_X + 500, y: CENTER_Y + 300 }

describe('Reconciler 预测', () => {
  let r: Reconciler
  let start: PlayerState

  beforeEach(() => {
    start = mkPlayer()
    r = new Reconciler()
    r.init(clonePlayer(start))
  })

  it('predict 会立刻改变本地状态', () => {
    r.predict(mkInput(0, FAR), MAP, null)
    r.predict(mkInput(1), MAP, null)
    expect(r.local.x === CENTER_X && r.local.y === CENTER_Y).toBe(false)
    expect(r.pendingCount).toBe(2)
  })

  it('predict 把本步触发的动作透出来', () => {
    expect(r.predict(mkInput(0), MAP, null)).toEqual([])
    // targeted 技能要先锁定目标（见 shared/sim.ts），先下一条锁定命令
    expect(r.predict(mkInput(1, { type: 'attackTarget', id: 'm1' }), MAP, null)).toEqual([])
    expect(r.predict(mkInput(2, { type: 'cast', slot: 0 }), MAP, null))
      .toEqual([{ type: 'skill', slot: 0, tx: undefined, ty: undefined }])
    // CD 中再按不该出第二次，否则特效会连闪
    expect(r.predict(mkInput(3, { type: 'cast', slot: 0 }), MAP, null)).toEqual([])
  })

  it('自动锁定：cast 自带 targetId 时不用先发 attackTarget 也能出招', () => {
    expect(r.predict(mkInput(0, { type: 'cast', slot: 0, targetId: 'm9' }), MAP, null))
      .toEqual([{ type: 'skill', slot: 0, tx: undefined, ty: undefined }])
    expect(r.local.targetId).toBe('m9')
  })
})

describe('Reconciler 非法职业', () => {
  it('快照带来未知职业时预测不抛错 —— 退回到 init 时的合法职业参数', () => {
    const r = new Reconciler()
    r.init(mkPlayer())
    r.local.cls = 'ghost' as never
    expect(() => r.predict(mkInput(0), MAP, null)).not.toThrow()
  })
})

describe('Reconciler 待确认输入生命周期', () => {
  it('未初始化的预测抛错，但不留下待重放输入', () => {
    const r = new Reconciler()

    expect(() => r.predict(mkInput(0, FAR), MAP, null)).toThrow('Reconciler 未 init')
    expect(r.pendingCount).toBe(0)
  })

  it('重连初始化清掉旧输入，重启的 seq 只重放新连接的命令', () => {
    const r = new Reconciler()
    r.init(mkPlayer())
    r.predict(mkInput(0, FAR), MAP, null)
    r.predict(mkInput(1), MAP, null)
    expect(r.pendingCount).toBe(2)

    const restored = mkPlayer()
    restored.x += 100
    const serverStart = clonePlayer(restored)
    r.init(restored)
    expect(r.pendingCount).toBe(0)

    const inputs = [mkInput(0), mkInput(1)]
    for (const input of inputs) r.predict(input, MAP, null)
    const serverAck = authoritative(serverStart, inputs.slice(0, 1))
    r.reconcile(toNet(serverAck), toSelf(serverAck), 0, MAP, null)

    expect(r.pendingCount).toBe(1)
    expect(r.local.x).toBe(serverStart.x)
    expect(r.local.y).toBe(serverStart.y)
    expect(r.local.moveTarget).toBeNull()
    expect(r.local.path).toEqual([])
    r.reconcile(toNet(serverStart), toSelf(serverStart), 1, MAP, null)
    expect(r.pendingCount).toBe(0)
  })

  it('路径记账淘汰后仍保留全部未确认子步，只有 ack 才释放它们', () => {
    const r = new Reconciler()
    const start = mkPlayer()
    start.attackCd = 20
    r.init(clonePlayer(start))
    // 约 7 秒尚在连接失活期限内；路径记账上限不能变成 pending 截断上限。
    const inputs = Array.from({ length: 420 }, (_, seq) => mkInput(seq))
    const serverFull = authoritative(start, inputs)
    for (const input of inputs) r.predict(input, MAP, null)
    expect(r.pendingCount).toBe(420)

    // 输入尚未到达服务端时，快照仍可能携带初始 ack -1。
    r.reconcile(toNet(start), toSelf(start), -1, MAP, null)
    expect(r.pendingCount).toBe(420)
    expect(r.local.attackCd).toBeCloseTo(serverFull.attackCd, 6)

    const serverAck = authoritative(start, inputs.slice(0, 410))
    r.reconcile(toNet(serverAck), toSelf(serverAck), 409, MAP, null)
    expect(r.pendingCount).toBe(10)
    expect(r.local.attackCd).toBeCloseTo(serverFull.attackCd, 6)
    r.reconcile(toNet(serverFull), toSelf(serverFull), 419, MAP, null)
    expect(r.pendingCount).toBe(0)
    expect(r.local.attackCd).toBeCloseTo(serverFull.attackCd, 6)
  })
})

describe('Reconciler 可变对象隔离', () => {
  it('重放递减冷却并移除到期状态，不改写仍供界面读取的权威快照', () => {
    const r = new Reconciler()
    const start = mkPlayer()
    start.attackCd = 1
    start.skillCds[0] = 2
    start.inventory = [{ itemId: 'jinchuangyao', count: 2 }]
    start.equipped.weapon = 'tiejian'
    start.bounty = { id: 'zhusun', killed: 1 }
    start.visited.push('xigu2')
    applyStatus(start.statuses, 'jiansu', SIM_DT * 4, 0.5)
    r.init(clonePlayer(start))
    const inputs = [mkInput(0, FAR), ...Array.from({ length: 8 }, (_, i) => mkInput(i + 1))]
    for (const input of inputs) r.predict(input, MAP, null)
    const serverAck = authoritative(start, inputs.slice(0, 1))
    const serverFull = authoritative(start, inputs)
    const net = toNet(serverAck)
    const self = toSelf(serverAck)
    const snapshotBefore = structuredClone({ net, self })
    freezeTree(net)
    freezeTree(self)

    expect(() => r.reconcile(net, self, 0, MAP, null)).not.toThrow()
    expect(r.local.x).toBeCloseTo(serverFull.x, 6)
    expect(r.local.y).toBeCloseTo(serverFull.y, 6)
    expect(r.local.skillCds[0]).toBeCloseTo(serverFull.skillCds[0], 6)
    expect(r.local.statuses).toEqual([])
    expect(net.statuses).toHaveLength(1)
    expect(net.statuses[0].remain).toBeGreaterThan(0)
    expect(() => r.predict(mkInput(9), MAP, null)).not.toThrow()
    expect({ net, self }).toEqual(snapshotBefore)
  })

  it('和解和后续预测不会回写旧本地状态里的路径、冷却和状态实例', () => {
    const r = new Reconciler()
    const start = mkPlayer()
    start.skillCds[0] = 2
    applyStatus(start.statuses, 'jiansu', 1, 0.5)
    r.init(clonePlayer(start))
    const inputs = [mkInput(0, FAR), ...Array.from({ length: 12 }, (_, i) => mkInput(i + 1))]
    for (const input of inputs) r.predict(input, MAP, null)
    const previous = r.local
    const previousBefore = structuredClone(previous)
    const serverAck = authoritative(start, inputs.slice(0, 4))
    freezeTree(previous)

    expect(() => r.reconcile(toNet(serverAck), toSelf(serverAck), 3, MAP, null)).not.toThrow()
    expect(r.local).not.toBe(previous)
    expect(r.local.path.length).toBeGreaterThan(0)
    expect(r.local.path).not.toBe(previous.path)
    expect(r.local.path[0]).not.toBe(previous.path[0])
    expect(() => r.predict(mkInput(13), MAP, null)).not.toThrow()
    expect(r.local.skillCds[0]).toBeLessThan(previous.skillCds[0])
    expect(r.local.statuses[0].remain).toBeLessThan(previous.statuses[0].remain)
    expect(previous).toEqual(previousBefore)
  })

  it('预测与重放不改写随后会发往服务器的输入和命令', () => {
    const r = new Reconciler()
    const start = mkPlayer()
    r.init(clonePlayer(start))
    const inputs = [
      mkInput(0, { ...FAR }),
      mkInput(1, { type: 'cast', slot: 0, targetId: 'm9' }),
      mkInput(2),
    ]
    const inputsBefore = structuredClone(inputs)
    freezeTree(inputs)

    for (const input of inputs) expect(() => r.predict(input, MAP, null)).not.toThrow()
    const serverAck = authoritative(start, inputs.slice(0, 1))
    const serverFull = authoritative(start, inputs)
    expect(() => r.reconcile(toNet(serverAck), toSelf(serverAck), 0, MAP, null)).not.toThrow()
    expect(r.local.targetId).toBe(serverFull.targetId)
    expect(r.local.skillCds[0]).toBeCloseTo(serverFull.skillCds[0], 6)
    expect(inputs).toEqual(inputsBefore)
  })
})

describe('Reconciler 和解', () => {
  let r: Reconciler
  let start: PlayerState

  beforeEach(() => {
    start = mkPlayer()
    r = new Reconciler()
    r.init(clonePlayer(start))
  })

  it('全部确认后 pending 清空、位置等于服务器位置', () => {
    const inputs = [mkInput(0, FAR), mkInput(1), mkInput(2)]
    for (const inp of inputs) r.predict(inp, MAP, null)
    const srv = authoritative(start, inputs)

    const drift = r.reconcile(toNet(srv), toSelf(srv), 2, MAP, null)
    expect(r.pendingCount).toBe(0)
    expect(r.local.x).toBeCloseTo(srv.x, 6)
    expect(r.local.y).toBeCloseTo(srv.y, 6)
    expect(drift).toBeLessThan(0.001)
  })

  it('只确认到一半时，未确认的输入被重放，结果与全量权威模拟一致', () => {
    const inputs = [mkInput(0, FAR), ...[1, 2, 3, 4, 5].map((i) => mkInput(i))]
    for (const inp of inputs) r.predict(inp, MAP, null)

    const srvHalf = authoritative(start, inputs.slice(0, 3))
    const srvFull = authoritative(start, inputs)

    r.reconcile(toNet(srvHalf), toSelf(srvHalf), 2, MAP, null)
    expect(r.pendingCount).toBe(3)
    expect(r.local.x).toBeCloseTo(srvFull.x, 6)
    expect(r.local.y).toBeCloseTo(srvFull.y, 6)
  })

  it('快照坐标非有限时整单丢掉 —— 坏基准不进本地状态，纠偏距离按 0（ignore）', () => {
    const before = { x: r.local.x, y: r.local.y }
    const net = toNet(start)
    net.x = NaN
    const drift = r.reconcile(net, toSelf(start), 0, MAP, null)
    expect(drift).toBe(0)
    expect(r.local.x).toBe(before.x)
    expect(r.local.y).toBe(before.y)
    expect(Number.isFinite(r.local.x)).toBe(true)
  })

  it('带 targetId 的 cast 重放后纠偏距离仍为 0 —— 锁定由 input 携带，不是本地状态', () => {
    const inputs = [
      mkInput(0, FAR),
      mkInput(1, { type: 'cast', slot: 0, targetId: 'm9' }),
      mkInput(2),
      mkInput(3),
    ]
    for (const inp of inputs) r.predict(inp, MAP, null)
    // 只确认到第 1 步：后面三步（含那条自动锁定的 cast）要重放
    const srvHalf = authoritative(start, inputs.slice(0, 1))
    const srvFull = authoritative(start, inputs)

    r.reconcile(toNet(srvHalf), toSelf(srvHalf), 0, MAP, null)
    expect(r.local.x).toBeCloseTo(srvFull.x, 6)
    expect(r.local.y).toBeCloseTo(srvFull.y, 6)
    expect(r.local.targetId).toBe('m9')
    expect(r.local.skillCds[0]).toBeCloseTo(srvFull.skillCds[0], 6)
  })

  it('无丢包时连续和解 200 步，每次纠偏距离都趋近于 0', () => {
    // 这条是 README 里「纠偏距离恒为 0」那句话的可执行凭证。
    // 200 步足够跨过多个 waypoint —— 只用几步的话跨 waypoint 的 bug 抓不到。
    const drifts: number[] = []
    let srv = clonePlayer(start)
    for (let seq = 0; seq < 200; seq++) {
      const inp = mkInput(seq, seq === 0 ? FAR : null)
      r.predict(inp, MAP, null)
      srv = authoritative(srv, [inp])
      drifts.push(r.reconcile(toNet(srv), toSelf(srv), seq, MAP, null))
    }
    for (const d of drifts) expect(d).toBeLessThan(0.001)
  })

  it('落后确认时也不发散：客户端跑在前面 20 步，路径基准取 ackSeq 那一刻的', () => {
    // path 历史存在的全部理由：客户端当前的 path 已经比 ackSeq 时更短，
    // 拿当前 path 当基准会跳过 waypoint。
    const inputs = [mkInput(0, FAR), ...Array.from({ length: 60 }, (_, i) => mkInput(i + 1))]
    for (const inp of inputs) r.predict(inp, MAP, null)

    const acked = 40
    const srv = authoritative(start, inputs.slice(0, acked + 1))
    const srvFull = authoritative(start, inputs)

    const drift = r.reconcile(toNet(srv), toSelf(srv), acked, MAP, null)
    expect(r.local.x).toBeCloseTo(srvFull.x, 6)
    expect(r.local.y).toBeCloseTo(srvFull.y, 6)
    expect(drift).toBeLessThan(0.001)
  })

  it('服务端把 moveTo 抹掉时（命令超配额），按服务端的落点重算而不是硬用本地的', () => {
    const inputs = [mkInput(0, FAR), mkInput(1), mkInput(2)]
    for (const inp of inputs) r.predict(inp, MAP, null)
    // 服务端没收到那条 moveTo：位置没动、moveTarget 是 null
    const srv = clonePlayer(start)
    r.reconcile(toNet(srv), toSelf(srv), 2, MAP, null)
    expect(r.local.moveTarget).toBeNull()
    expect(r.local.path).toEqual([])
    expect(r.local.x).toBeCloseTo(CENTER_X, 6)
  })

  it('被配额抹掉的移动纠偏后，后续 ack 沿重放重建的路径继续前进', () => {
    const inputs = Array.from({ length: 51 }, (_, seq) => mkInput(seq,
      seq === 0 ? FAR
        : seq === 41 ? { type: 'moveTo', x: CENTER_X, y: CENTER_Y - 500 }
          : null,
    ))
    for (const input of inputs) r.predict(input, MAP, null)
    // cmdBudget 不足会只抹掉第 0 步命令、保留子步；之后配额恢复，接受第 41 步移动。
    const serverInputs = inputs.map((input) => input.seq === 0 ? mkInput(0) : input)
    const serverFull = authoritative(start, serverInputs)

    // 按顺序处理延迟到达的快照；第 41 步寻路应从纠偏后的中心村位置开始。
    for (let ackSeq = 20; ackSeq <= 44; ackSeq += 3) {
      const serverAck = authoritative(start, serverInputs.slice(0, ackSeq + 1))
      r.reconcile(toNet(serverAck), toSelf(serverAck), ackSeq, MAP, null)
      expect(r.pendingCount).toBe(50 - ackSeq)
      expect(r.local.x, `ack ${ackSeq}`).toBeCloseTo(serverFull.x, 6)
      expect(r.local.y, `ack ${ackSeq}`).toBeCloseTo(serverFull.y, 6)
      expect(r.local.path, `ack ${ackSeq}`).toEqual(serverFull.path)
    }
  })

  it('服务端一批里只留最后一条 moveTo 时，客户端仍与权威收敛（连点鼠标）', () => {
    // server/net.ts 的 lastMoveIdx：同一批输入里只保留最后一条 moveTo，
    // 前面的 moveTo 抹成 null。客户端是按子步逐条预测的，这里按 3 条一批
    // 复现服务端的抹除，再逐批 ack，检查预测与权威是否收敛。
    const r = new Reconciler()
    const start = mkPlayer()
    r.init(clonePlayer(start))
    let srv = clonePlayer(start)
    let seq = 0

    for (let b = 0; b < 20; b++) {
      const batch: Input[] = []
      for (let i = 0; i < 3; i++) {
        const cmd: Command | null = (i === 0 || i === 2) && b % 2 === 0 ? FAR : null
        batch.push(mkInput(seq++, cmd))
      }
      for (const inp of batch) r.predict(inp, MAP, null)

      let lastMove = -1
      for (let i = 0; i < batch.length; i++) {
        if (batch[i].cmd?.type === 'moveTo') lastMove = i
      }
      for (let i = 0; i < batch.length; i++) {
        const inp = batch[i]
        const cmd = inp.cmd?.type === 'moveTo' && i !== lastMove ? null : inp.cmd
        stepPlayer(srv, cmd, CTX)
      }

      r.reconcile(toNet(srv), toSelf(srv), batch[batch.length - 1].seq, MAP, null)
      expect(r.pendingCount).toBe(0)
      expect(r.local.x).toBeCloseTo(srv.x, 6)
      expect(r.local.y).toBeCloseTo(srv.y, 6)
      expect(r.local.path).toEqual(srv.path)

      // 再走 6 个空子步：路径若被恢复成「从纠偏前位置算出来的」，这里就会发散
      for (let k = 0; k < 6; k++) {
        r.predict(mkInput(seq++), MAP, null)
        stepPlayer(srv, null, CTX)
        expect(r.local.x, `batch ${b} 空子步 ${k}`).toBeCloseTo(srv.x, 6)
        expect(r.local.y, `batch ${b} 空子步 ${k}`).toBeCloseTo(srv.y, 6)
      }
    }
  })

  it('服务端下发一个本地没有的 moveTarget 时，从服务端位置重算路径', () => {
    r.predict(mkInput(0), MAP, null)
    const srv = clonePlayer(start)
    srv.moveTarget = { x: CENTER_X + 400, y: CENTER_Y }
    r.reconcile(toNet(srv), toSelf(srv), 0, MAP, null)
    expect(r.local.moveTarget).toEqual({ x: CENTER_X + 400, y: CENTER_Y })
    expect(r.local.path.length).toBeGreaterThan(0)
  })

  /**
   * 漏掉这一行的后果是 visited 只在进房那一刻从首个快照里读一次：
   * 之后走到新的驿站碑前，服务端记下了、也报了那句「踏勘了xx驿」，
   * 但驿站页里那一行仍然灰着写「还没到过」，全屏地图上那座碑也一直是暗的。
   * 拍全屏地图时发现的（标题写着「驿站 1 / 9」而服务端有 4 座）。
   */
  it('踏勘过的驿站跟着快照更新 —— 不然走到新碑前客户端一直不知道', () => {
    expect(r.local.visited).toEqual(['cun'])
    const srv = clonePlayer(start)
    srv.visited = ['cun', 'xigu2']
    r.reconcile(toNet(srv), toSelf(srv), 0, MAP, null)
    expect(r.local.visited).toEqual(['cun', 'xigu2'])
  })

  it('服务器把玩家拉回时，本地立刻跟随服务器位置', () => {
    for (let seq = 0; seq < 5; seq++) {
      r.predict(mkInput(seq, seq === 0 ? FAR : null), MAP, null)
    }
    const yanked = clonePlayer(start)
    yanked.x = 300
    yanked.y = 300

    const drift = r.reconcile(toNet(yanked), toSelf(yanked), 4, MAP, null)
    expect(drift).toBeGreaterThan(100)
    expect(r.local.x).toBeCloseTo(300, 6)
    expect(r.local.y).toBeCloseTo(300, 6)
  })

  it('权威字段以服务器为准，不被本地预测覆盖', () => {
    r.predict(mkInput(0, FAR), MAP, null)
    const srv = authoritative(start, [mkInput(0, FAR)])
    srv.hp = 33
    srv.level = 4
    r.reconcile(
      toNet(srv),
      toSelf(srv, { exp: 77, wuzhu: 12, targetId: 'm3' }),
      0, MAP, null,
    )

    expect(r.local.hp).toBe(33)
    expect(r.local.level).toBe(4)
    expect(r.local.exp).toBe(77)
    expect(r.local.wuzhu).toBe(12)
    expect(r.local.targetId).toBe('m3')
  })

  it('已确认的输入被丢弃，不会被二次重放', () => {
    for (let seq = 0; seq < 10; seq++) r.predict(mkInput(seq), MAP, null)
    const srv = authoritative(start, [])
    r.reconcile(toNet(srv), toSelf(srv), 7, MAP, null)
    expect(r.pendingCount).toBe(2)
  })
})

describe('状态的和解', () => {
  it('从快照整体覆盖，acc 补 0', () => {
    const r = new Reconciler()
    const p = mkPlayer()
    r.init(p)
    // 本地先自己挂一个假的，验证覆盖是「整体替换」而不是合并
    applyStatus(r.local.statuses, 'hunmi', 5)
    const net = toNet(p)
    net.statuses = [{ id: 'zhongdu', remain: 4.5, mag: 3, stacks: 1 }]
    r.reconcile(net, toSelf(p), 0, MAP, null)
    expect(r.local.statuses).toEqual([
      { id: 'zhongdu', remain: 4.5, mag: 3, acc: 0, stacks: 1 },
    ])
  })

  /**
   * 滚动发布时新服务端会下发旧客户端不认识的 id。状态表是「本地已知 id」
   * 的封闭集合，未知 id 一旦进了 recon.local.statuses，下一帧
   * predict -> stepPlayer -> tickStatuses 就会读 STATUSES[id].interval 抛错；
   * 打开人物页也会在 Menu.renderStatuses 里抛。所以在快照入口处滤掉。
   */
  it('快照里的未知状态 id 不进本地状态表，下一步预测也不抛错', () => {
    const r = new Reconciler()
    const p = mkPlayer()
    r.init(p)
    const net = toNet(p)
    net.statuses = [{ id: '__nope__', remain: 1, mag: 0, stacks: 1 } as unknown as StatusNet]
    r.reconcile(net, toSelf(p), 0, MAP, null)
    expect(r.local.statuses).toEqual([])
    expect(() => r.predict(mkInput(1), MAP, null)).not.toThrow()
  })

  it('未知状态不会让下一帧 predict 在 tickStatuses 里抛错', () => {
    const r = new Reconciler()
    const p = mkPlayer()
    r.init(p)
    const net = toNet(p)
    net.statuses = [{ id: '__nope__', remain: 1, mag: 0, stacks: 1 } as unknown as StatusNet]
    r.reconcile(net, toSelf(p), 0, MAP, null)
    expect(() => r.predict(mkInput(1), MAP, null)).not.toThrow()
  })

  it('已知状态与未知状态混在一起时只保留已知的，并继续正常计时', () => {
    const r = new Reconciler()
    const p = mkPlayer()
    r.init(p)
    const net = toNet(p)
    net.statuses = [
      { id: '__nope__', remain: 1, mag: 0, stacks: 1 } as unknown as StatusNet,
      { id: 'jiansu', remain: 2, mag: 0.5, stacks: 1 },
    ]
    r.reconcile(net, toSelf(p), 0, MAP, null)
    expect(r.local.statuses).toEqual([
      { id: 'jiansu', remain: 2, mag: 0.5, acc: 0, stacks: 1 },
    ])
    expect(() => r.predict(mkInput(1), MAP, null)).not.toThrow()
    expect(r.local.statuses[0].remain).toBeLessThan(2)
  })

  it('init 时就滤掉未知状态 —— 首个快照同样可能来自更新的服务端', () => {
    const r = new Reconciler()
    const p = mkPlayer()
    applyStatus(p.statuses, 'zhongdu', 2)
    p.statuses.push({
      id: '__nope__', remain: 1, mag: 0, acc: 0, stacks: 1,
    } as unknown as StatusInstance)
    r.init(p)
    expect(r.local.statuses.map((s) => s.id)).toEqual(['zhongdu'])
    expect(() => r.predict(mkInput(1), MAP, null)).not.toThrow()
  })

  it('init 不改写调用方的对象，也不持有它的引用', () => {
    const r = new Reconciler()
    const p = mkPlayer()
    applyStatus(p.statuses, 'zhongdu', 2)
    p.statuses.push({
      id: '__nope__', remain: 1, mag: 0, acc: 0, stacks: 1,
    } as unknown as StatusInstance)
    const before = structuredClone(p)

    r.init(p)
    // 过滤未知状态不能落在调用方的对象上
    expect(p).toEqual(before)
    // 调用方之后继续用同一份对象，不该改到预测基线
    p.x += 100
    expect(r.local.x).toBe(before.x)
    expect(() => r.predict(mkInput(1), MAP, null)).not.toThrow()
  })

  it('本地会预测状态的 remain 递减 —— 图标倒计时才不会卡住', () => {
    const r = new Reconciler()
    const p = mkPlayer()
    r.init(p)
    const net = toNet(p)
    net.statuses = [{ id: 'jiansu', remain: 2, mag: 0.5, stacks: 1 }]
    r.reconcile(net, toSelf(p), 0, MAP, null)
    const before = r.local.statuses[0].remain
    r.predict(mkInput(1), MAP, null)
    expect(r.local.statuses[0].remain).toBeLessThan(before)
  })
})
