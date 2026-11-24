import { describe, it, expect } from 'vitest'
import {
  MAX_BATCH_INTENTS,
  snapshotSlots,
  planConsumes,
  applyConsumePlan,
  consumeWithSnapshot,
  planRows,
  planText,
  receiptText,
  reasonText,
  slotBatchAudit,
  type SlotIntent,
} from '../server/slotBatch'
import { newPlayer, Room } from '../server/room'
import { consumeSlot, countOf } from '../server/inventory'
import { INVENTORY_SLOTS } from '../shared/constants'
import type { PlayerState } from '../shared/types'

function player(): PlayerState {
  return newPlayer('p1', '甲', 'jianshi', new Room().map)
}

describe('snapshotSlots 快照与下标对齐', () => {
  it('逐格复制，和背包下标一一对应；改原背包不影响快照', () => {
    const p = player()
    p.inventory = [
      { itemId: 'jinchuangyao', count: 1 },
      { itemId: 'zhusun', count: 3 },
    ]
    const snap = snapshotSlots(p)
    expect(snap).toEqual([
      { itemId: 'jinchuangyao', count: 1, valid: true },
      { itemId: 'zhusun', count: 3, valid: true },
    ])
    p.inventory[1].count = 99
    expect(snap[1].count).toBe(3)
  })
})

describe('与既有背包数据的集成', () => {
  const setup = () => {
    const p = player()
    p.inventory = [
      { itemId: 'jinchuangyao', count: 1 },
      { itemId: 'zhusun', count: 3 },
      { itemId: 'lugen', count: 2 },
    ]
    return p
  }

  it('consumeWithSnapshot 一次调用完成快照→编排→应用，结果与分步调用一致', () => {
    const a = setup()
    const b = setup()
    const intents: SlotIntent[] = [{ slot: 0, n: 1 }, { slot: 1, n: 1 }]
    const plan = planConsumes(snapshotSlots(a), intents)
    const expected = applyConsumePlan(a, plan)
    expect(consumeWithSnapshot(b, intents)).toEqual(expected)
    expect(b.inventory).toEqual(a.inventory)
  })

  it('对照：串行 consumeSlot 同一帧两意图会错位，批量结算不会', () => {
    const naive = setup()
    // 旧做法：两条消息各按「当前下标」扣 —— 第一格 splice 后，第二条的 slot=1
    // 已经变成鹿茸，竹笋完全没动
    consumeSlot(naive, 0, 1)
    consumeSlot(naive, 1, 1)
    expect(countOf(naive, 'zhusun')).toBe(3)
    expect(countOf(naive, 'lugen')).toBe(1)

    const fixed = setup()
    const result = consumeWithSnapshot(fixed, [{ slot: 0, n: 1 }, { slot: 1, n: 1 }])
    expect(result.ok).toBe(true)
    expect(countOf(fixed, 'zhusun')).toBe(2)
    expect(countOf(fixed, 'lugen')).toBe(2)
  })

  it('批量结算复用既有 countOf 口径，坏格子不影响计数', () => {
    const p = setup()
    p.inventory.push(null as never)
    const result = consumeWithSnapshot(p, [{ slot: 2, n: 2 }])
    expect(result.ok).toBe(true)
    expect(countOf(p, 'lugen')).toBe(0)
    expect(p.inventory).toHaveLength(3)
  })

  it('计划被拒时背包与钱袋分毫不动', () => {
    const p = setup()
    p.wuzhu = 123
    const result = consumeWithSnapshot(p, [{ slot: 1, n: 99 }])
    expect(result.ok).toBe(false)
    expect(result.applied).toBe(0)
    expect(p.wuzhu).toBe(123)
    expect(p.inventory).toEqual([
      { itemId: 'jinchuangyao', count: 1 },
      { itemId: 'zhusun', count: 3 },
      { itemId: 'lugen', count: 2 },
    ])
  })
})

describe('批量消费的派生文案', () => {
  const samplePlan = () => {
    const p = player()
    p.inventory = [{ itemId: 'jinchuangyao', count: 1 }, { itemId: 'zhusun', count: 3 }]
    return planConsumes(snapshotSlots(p), [{ slot: 0, n: 1 }, { slot: 1, n: 2 }])
  }

  it('planRows 按应用顺序列出每步，含物品名与行文案', () => {
    expect(planRows(samplePlan())).toEqual([
      { slot: 1, itemId: 'zhusun', name: '竹笋', n: 2, text: '第2格 竹笋 ×2' },
      { slot: 0, itemId: 'jinchuangyao', name: '金创药', n: 1, text: '第1格 金创药 ×1（清空）' },
    ])
  })

  it('planText 汇总计划，来自派生行而非另抄物品名', () => {
    const text = planText(samplePlan())
    expect(text).toBe('结算 2 笔：第2格 竹笋 ×2、第1格 金创药 ×1（清空）')
    expect(text).toBe(planText(samplePlan()))
  })

  it('失败的计划给出原因，不伪装成一笔可执行的交易', () => {
    const failed = planConsumes([], [{ slot: 0, n: 1 }])
    expect(planRows(failed)).toEqual([])
    expect(planText(failed)).toBe('无法结算：快照下标无效')
  })

  it('receiptText 区分成功与失败', () => {
    expect(receiptText({ ok: true, applied: 2, failed: 0, reason: '' })).toBe('已结算 2 笔')
    expect(receiptText({ ok: true, applied: 0, failed: 0, reason: '' })).toBe('无需结算')
    expect(receiptText({ ok: false, applied: 0, failed: 0, reason: 'stale-snapshot' }))
      .toBe('未结算：快照已变化，请按最新背包重试')
  })

  it('reasonText 给已知原因中文，未知原因原样回退', () => {
    expect(reasonText('stale-snapshot')).toBe('快照已变化，请按最新背包重试')
    expect(reasonText('insufficient')).toBe('数量不足')
    expect(reasonText('weird-new-reason')).toBe('weird-new-reason')
    expect(reasonText('')).toBe('未知原因')
  })
})

describe('slotBatchAudit 不变量审计', () => {
  it('默认确定性遍历通过全部不变量', () => {
    const a = slotBatchAudit()
    expect(a.ok).toBe(true)
    expect(a.mismatch).toEqual([])
    expect(a.runs).toBeGreaterThan(0)
  })

  it('runs 参数守门：0 / 负数 / 非整数 / 超大数', () => {
    expect(slotBatchAudit(0).runs).toBe(0)
    expect(slotBatchAudit(-5).runs).toBe(0)
    expect(slotBatchAudit(1.5).runs).toBe(0)
    expect(slotBatchAudit(1e9).runs).toBe(1000)
    expect(slotBatchAudit('20' as unknown as number).runs).toBe(0)
  })

  it('确定性：两次默认审计逐字段相同', () => {
    expect(slotBatchAudit()).toEqual(slotBatchAudit())
  })

  it('每次从同一随机种子起步，不被上一次调用带偏', () => {
    const a = slotBatchAudit(50)
    slotBatchAudit(200)
    const b = slotBatchAudit(50)
    expect(a).toEqual(b)
  })
})

describe('同 tick 多槽位消费', () => {
  it('前一条把格子 splice 掉，后一条仍作用于快照里那一格，不串行错位', () => {
    const p = player()
    p.inventory = [
      { itemId: 'jinchuangyao', count: 1 },
      { itemId: 'zhusun', count: 3 },
      { itemId: 'lugen', count: 2 },
    ]
    const snap = snapshotSlots(p)
    const intents: SlotIntent[] = [{ slot: 0, n: 1 }, { slot: 1, n: 1 }]
    const plan = planConsumes(snap, intents)
    expect(plan.ok).toBe(true)
    const result = applyConsumePlan(p, plan)
    expect(result.ok).toBe(true)
    expect(result.applied).toBe(2)
    // 正确的是金创药那格消失、竹笋少一件；错位的做法会把后一条打到鹿茸上
    expect(p.inventory).toEqual([
      { itemId: 'zhusun', count: 2 },
      { itemId: 'lugen', count: 2 },
    ])
  })

  it('步骤按快照下标从大到小排，splice 不会挪动还没处理的格子', () => {
    const p = player()
    p.inventory = [
      { itemId: 'jinchuangyao', count: 1 },
      { itemId: 'zhusun', count: 1 },
      { itemId: 'lugen', count: 1 },
    ]
    const plan = planConsumes(snapshotSlots(p), [
      { slot: 0, n: 1 }, { slot: 2, n: 1 }, { slot: 1, n: 1 },
    ])
    expect(plan.ok).toBe(true)
    expect(plan.steps.map((s) => s.slot)).toEqual([2, 1, 0])
    expect(plan.steps.map((s) => s.removesSlot)).toEqual([true, true, true])
    applyConsumePlan(p, plan)
    expect(p.inventory).toHaveLength(0)
  })

  it('计划记录每步的目标 itemId 与快照数量，来自同一帧快照', () => {
    const p = player()
    p.inventory = [{ itemId: 'zhusun', count: 2 }, { itemId: 'lugen', count: 1 }]
    const plan = planConsumes(snapshotSlots(p), [{ slot: 1, n: 1 }])
    expect(plan.steps).toEqual([
      { slot: 1, itemId: 'lugen', n: 1, removesSlot: true, snapshotCount: 1 },
    ])
  })

describe('批量消费的极值守门', () => {
  it('一次最多 INVENTORY_SLOTS 条意图，超出整批拒绝', () => {
    expect(MAX_BATCH_INTENTS).toBe(INVENTORY_SLOTS)
    const snap = Array.from({ length: INVENTORY_SLOTS + 1 }, () => ({
      itemId: 'zhusun', count: 5, valid: true,
    }))
    const intents = snap.map((_, i) => ({ slot: i, n: 1 }))
    const plan = planConsumes(snap, intents)
    expect(plan.ok).toBe(false)
    expect(plan.reason).toBe('too-many-intents')
  })

  it('恰好 INVENTORY_SLOTS 条仍可编排', () => {
    const snap = Array.from({ length: INVENTORY_SLOTS }, () => ({
      itemId: 'zhusun', count: 5, valid: true,
    }))
    const intents = snap.map((_, i) => ({ slot: i, n: 1 }))
    expect(planConsumes(snap, intents).ok).toBe(true)
  })

  it('意图里的 itemId 若给了却不是字符串，单独报 bad-item-id', () => {
    const p = player()
    p.inventory = [{ itemId: 'zhusun', count: 2 }]
    const plan = planConsumes(snapshotSlots(p), [
      { slot: 0, n: 1, itemId: 42 as unknown as string },
    ])
    expect(plan.ok).toBe(false)
    expect(plan.reason).toBe('bad-item-id')
  })

  it('整批扣除总量溢出安全整数时拒绝，不产出会丢精度的计划', () => {
    const snap = [
      { itemId: 'dongwupi', count: Number.MAX_SAFE_INTEGER, valid: true },
      { itemId: 'dongwupi', count: Number.MAX_SAFE_INTEGER, valid: true },
    ]
    const plan = planConsumes(snap, [
      { slot: 0, n: Number.MAX_SAFE_INTEGER },
      { slot: 1, n: Number.MAX_SAFE_INTEGER },
    ])
    expect(plan.ok).toBe(false)
    expect(plan.reason).toBe('overflow')
  })

  it('空意图是合法的空批次，应用后背包不变', () => {
    const p = player()
    p.inventory = [{ itemId: 'zhusun', count: 3 }]
    const plan = planConsumes(snapshotSlots(p), [])
    expect(plan).toEqual({ ok: true, reason: '', steps: [] })
    const result = applyConsumePlan(p, plan)
    expect(result).toEqual({ ok: true, applied: 0, failed: 0, reason: '' })
    expect(p.inventory).toEqual([{ itemId: 'zhusun', count: 3 }])
  })

  it('坏形状的快照格子不冒充有效格，瞄准它就整批拒绝', () => {
    const p = player()
    p.inventory = [null as never, { itemId: 'zhusun', count: 3 }]
    const snap = snapshotSlots(p)
    expect(snap[0]).toEqual({ itemId: '', count: 0, valid: false })
    expect(planConsumes(snap, [{ slot: 0, n: 1 }]).reason).toBe('invalid-slot')
    expect(planConsumes(snap, [{ slot: 1, n: 1 }]).ok).toBe(true)
  })

  it('背包形状坏了不崩：快照为空，批量一律拒绝', () => {
    const p = player()
    p.inventory = null as never
    expect(snapshotSlots(p)).toEqual([])
    const plan = planConsumes(snapshotSlots(p), [{ slot: 0, n: 1 }])
    expect(plan.reason).toBe('bad-slot')
    expect(applyConsumePlan(p, plan).ok).toBe(false)
  })
})

  it('快照之后该格数量变了就整笔拒绝，不按旧快照多扣或整格移走', () => {
    const p = player()
    p.inventory = [{ itemId: 'jinchuangyao', count: 1 }]
    const plan = planConsumes(snapshotSlots(p), [{ slot: 0, n: 1 }])
    // 快照之后别人往这格补了货：当前是 5 件，不再是快照那一刻的 1 件
    p.inventory[0].count = 5
    const result = applyConsumePlan(p, plan)
    expect(result.ok).toBe(false)
    expect(result.applied).toBe(0)
    expect(p.inventory).toEqual([{ itemId: 'jinchuangyao', count: 5 }])
  })
})
