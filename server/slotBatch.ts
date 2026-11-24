/**
 * 同 tick 多槽位消费的「按快照身份」结算器。
 *
 * 问题：客户端基于同一帧快照连发 shopSell / useItem，每条都带着「第几格」。
 * 服务端串行处理时，前一条把某格扣到 0 并 splice 掉，后面的格子整体左移，
 * 后一条于是打在错误的物品上。协议形状不能改（加 slotId 要动 protocol.ts），
 * 所以这里在服务端把一帧里的多次消费**合成一笔**：先给该帧拍一份逐格快照，
 * 把所有意图按快照下标校验并重排，再一次性应用到背包。
 *
 * 语义：意图认「快照里那一格是什么」，不认「应用时的当前下标」。每一步都带
 * 快照里读到的 itemId，应用前再核对一次现背包该格是否仍是这件东西；认不上就
 * 整笔拒绝，绝不部分生效。应用顺序按下标从大到小，splice 不会挪动尚未处理的格。
 *
 * 不进协议、不改存档 schema、不碰既有 consumeSlot —— 纯服务端结算辅助。
 */
import { INVENTORY_SLOTS } from '../shared/constants'
import { itemName } from '../shared/items'
import type { ItemId, PlayerState } from '../shared/types'

/**
 * 一条 input 消息里最多能塞多少条消费意图。背包本来就只有 INVENTORY_SLOTS 格，
 * 超过这个数的批次只可能是畸形包或攻击，整批拒绝。
 */
export const MAX_BATCH_INTENTS = INVENTORY_SLOTS

/** 一格的快照视图。valid=false 也要占位，否则下标会和真实背包错位。 */
export interface SlotView {
  itemId: string
  count: number
  valid: boolean
}

/** 一次消费意图：slot 是快照下标；itemId 可选，是客户端看到的那格物品。 */
export interface SlotIntent {
  slot: number
  n: number
  itemId?: string
}

export interface BatchStep {
  slot: number
  itemId: string
  n: number
  /** 快照那一刻这一格的数量。应用时要求 CURRENT 数量仍等于它，整笔才生效。 */
  snapshotCount: number
  removesSlot: boolean
}

export interface ConsumePlan {
  ok: boolean
  reason: string
  steps: BatchStep[]
}

export interface ApplyResult {
  ok: boolean
  applied: number
  failed: number
  reason: string
}

function isSlot(s: unknown): s is { itemId: string; count: number } {
  if (typeof s !== 'object' || s === null) return false
  const x = s as { itemId?: unknown; count?: unknown }
  return typeof x.itemId === 'string'
    && Number.isSafeInteger(x.count) && (x.count as number) > 0
}

/** 给背包拍快照：坏格子也保留一个 invalid 占位，保证下标一一对应。 */
export function snapshotSlots(p: PlayerState): SlotView[] {
  const inv: unknown = p && p.inventory
  if (!Array.isArray(inv)) return []
  return inv.map((s: unknown) => {
    if (!isSlot(s)) return { itemId: '', count: 0, valid: false }
    return { itemId: s.itemId, count: s.count, valid: true }
  })
}

/**
 * 把该帧的多次消费意图编排成一笔计划。重复瞄准同一格、坏下标、坏数量、
 * 目标已变、数量不足都让整笔失败 —— 不产出半张计划让调用方误以为能执行。
 */
export function planConsumes(
  snapshot: readonly SlotView[], intents: readonly SlotIntent[],
): ConsumePlan {
  if (!Array.isArray(snapshot) || !Array.isArray(intents)) {
    return { ok: false, reason: 'bad-input', steps: [] }
  }
  if (intents.length > MAX_BATCH_INTENTS) {
    return { ok: false, reason: 'too-many-intents', steps: [] }
  }
  const steps: BatchStep[] = []
  const seen = new Set<number>()
  let total = 0
  for (const intent of intents) {
    if (!intent || typeof intent !== 'object') {
      return { ok: false, reason: 'bad-intent', steps: [] }
    }
    const { slot, n } = intent
    if (!Number.isInteger(slot) || slot < 0 || slot >= snapshot.length) {
      return { ok: false, reason: 'bad-slot', steps: [] }
    }
    if (!Number.isSafeInteger(n) || n <= 0) {
      return { ok: false, reason: 'bad-count', steps: [] }
    }
    // 单条 n 安全不代表整批求和安全：两条 MAX_SAFE_INTEGER 相加会丢精度，
    // 之后任何按总量算的展示 / 校验都是错的。溢出就整批拒绝。
    const nextTotal = total + n
    if (!Number.isSafeInteger(nextTotal)) {
      return { ok: false, reason: 'overflow', steps: [] }
    }
    total = nextTotal
    if (seen.has(slot)) return { ok: false, reason: 'duplicate-slot', steps: [] }
    seen.add(slot)

    const view = snapshot[slot]
    if (!view || !view.valid) return { ok: false, reason: 'invalid-slot', steps: [] }
    if (intent.itemId !== undefined && typeof intent.itemId !== 'string') {
      return { ok: false, reason: 'bad-item-id', steps: [] }
    }
    if (intent.itemId !== undefined && intent.itemId !== view.itemId) {
      return { ok: false, reason: 'item-mismatch', steps: [] }
    }
    if (view.count < n) return { ok: false, reason: 'insufficient', steps: [] }
    steps.push({
      slot,
      itemId: view.itemId,
      n,
      snapshotCount: view.count,
      removesSlot: view.count === n,
    })
  }
  // 从大到小应用：高下标的 splice 不影响还没处理的低下标
  steps.sort((a, b) => b.slot - a.slot)
  return { ok: true, reason: '', steps }
}

/**
 * 把计划应用到背包。先整笔核对当前背包每格是否仍是快照里那件东西、数量够不够，
 * 有任何一格变了就整笔拒绝（并发消费 / 过期快照都不该造成部分结算）；核对通过
 * 后按 step 顺序应用。空计划合法，applied=0。
 */
export function applyConsumePlan(p: PlayerState, plan: ConsumePlan): ApplyResult {
  if (!plan || !plan.ok) {
    return { ok: false, applied: 0, failed: 0, reason: plan?.reason ?? 'bad-plan' }
  }
  if (!p || !Array.isArray(p.inventory)) {
    return { ok: false, applied: 0, failed: 0, reason: 'bad-inventory' }
  }
  for (const step of plan.steps) {
    const s = p.inventory[step.slot]
    // 认的是「快照里那一格」：物品和数量都得没变。只查 count>=n 的话，中间有人
    // 补货会让快照计数失真，removesSlot 与实扣不一致，可能整格被移走 —— 宁可
    // 整笔拒绝让客户端按新快照重试，也不按过期身份结算。
    if (!isSlot(s) || s.itemId !== step.itemId || s.count !== step.snapshotCount) {
      return { ok: false, applied: 0, failed: 0, reason: 'stale-snapshot' }
    }
  }
  for (const step of plan.steps) {
    const s = p.inventory[step.slot] as { itemId: string; count: number }
    s.count -= step.n
    if (s.count === 0) p.inventory.splice(step.slot, 1)
  }
  return { ok: true, applied: plan.steps.length, failed: 0, reason: '' }
}

/**
 * 单调用入口：给一帧里的多个消费意图拍快照、编排、整笔应用。拆成三个导出函数
 * 是为了单测每一步；真正要用的时候（handler 侧按快照身份结算）走这一个门，
 * 免得有人漏掉「先快照」或「先核对」其中一步又退回串行错位。
 *
 * 注意：net.ts 的消息分发目前仍是一条消息一个 handler；把同一 tick 的两条
 * 消费消息合成一次调用需要协议层先定「按快照 id 还是当前索引」的语义，
 * 那次接线是独立的一轮，这里先把可复用的结算入口与其对既有背包数据的行为钉住。
 */
export function consumeWithSnapshot(
  p: PlayerState, intents: readonly SlotIntent[],
): ApplyResult {
  const plan = planConsumes(snapshotSlots(p), intents)
  return applyConsumePlan(p, plan)
}

// ---------- 派生 / 呈现 ----------

/** 拒绝原因的可读文案。未知码原样回退，空串给兜底，不抛错。 */
export function reasonText(reason: string): string {
  if (typeof reason !== 'string' || reason.length === 0) return '未知原因'
  const known: Record<string, string> = {
    'bad-input': '输入异常',
    'bad-intent': '意图格式不对',
    'bad-slot': '快照下标无效',
    'bad-count': '数量不对',
    'bad-item-id': '物品标识不对',
    'duplicate-slot': '同一格被点了多次',
    'invalid-slot': '这一格不可用',
    'item-mismatch': '物品与快照不符',
    insufficient: '数量不足',
    'too-many-intents': '一次最多结算 8 笔',
    overflow: '数量合计过大',
    'bad-plan': '计划无效',
    'bad-inventory': '背包状态异常',
    'stale-snapshot': '快照已变化，请按最新背包重试',
  }
  return Object.prototype.hasOwnProperty.call(known, reason) ? known[reason] : reason
}

/** 图例行：每步一行，名字从既有 itemName 取，不在结算器里再抄一份道具名。 */
export function planRows(plan: ConsumePlan): Array<{
  slot: number; itemId: string; name: string; n: number; text: string
}> {
  if (!plan || !plan.ok || !Array.isArray(plan.steps)) return []
  return plan.steps.map((s) => {
    const name = itemName(s.itemId as ItemId)
    const text = `第${s.slot + 1}格 ${name} ×${s.n}${s.removesSlot ? '（清空）' : ''}`
    return { slot: s.slot, itemId: s.itemId, name, n: s.n, text }
  })
}

/** 计划摘要：失败时明说原因，不摆出一笔像是要执行的交易。 */
export function planText(plan: ConsumePlan): string {
  if (!plan || !plan.ok) return `无法结算：${reasonText(plan?.reason ?? '')}`
  const rows = planRows(plan)
  if (rows.length === 0) return '无可结算的扣减'
  return `结算 ${rows.length} 笔：${rows.map((r) => r.text).join('、')}`
}

/** 结算回执：成功 / 空批次 / 失败三态分开，供 notice 与调试面板共用。 */
export function receiptText(result: ApplyResult): string {
  if (!result || !result.ok) return `未结算：${reasonText(result?.reason ?? '')}`
  if (result.applied === 0) return '无需结算'
  return `已结算 ${result.applied} 笔`
}

// ---------- 不变量审计 ----------

export interface SlotBatchAudit {
  ok: boolean
  runs: number
  mismatch: string[]
}

/** 固定种子的 LCG：审计可复现，两次调用结果逐字段相同，不受调用顺序影响。 */
function auditRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * 对结算器的不变量做确定性抽查：合法批次必须整笔成功、扣的物品就是快照里那件、
 * 每种物品的总数恰好少掉意图数量、应用后不残留非正 / 非安全整数格。
 * runs 非整数 / 负数按 0 处理，上限 1000 防止误调用跑飞。纯函数，不改任何状态。
 */
export function slotBatchAudit(runs = 200): SlotBatchAudit {
  const total = Number.isInteger(runs) ? Math.max(0, Math.min(1000, runs)) : 0
  const mismatch: string[] = []
  const rand = auditRng(0x9e3779b9)
  const ids = ['jinchuangyao', 'zhusun', 'lugen', 'dongwupi'] as const

  for (let k = 0; k < total; k++) {
    const size = 1 + Math.floor(rand() * 6)
    const before = Array.from({ length: size }, () => ({
      itemId: ids[Math.floor(rand() * ids.length)],
      count: 1 + Math.floor(rand() * 5),
    }))
    const p = { inventory: before.map((s) => ({ ...s })) } as PlayerState
    const snap = snapshotSlots(p)

    const take = Math.min(size, 1 + Math.floor(rand() * 3))
    const chosen: number[] = []
    const seen = new Set<number>()
    for (let attempt = 0; attempt < 100 && chosen.length < take; attempt++) {
      const slot = Math.floor(rand() * size)
      if (seen.has(slot)) continue
      seen.add(slot)
      chosen.push(slot)
    }
    const intents: SlotIntent[] = chosen.map((slot) => ({
      slot,
      n: 1 + Math.floor(rand() * snap[slot].count),
    }))

    const sumByItem = (rows: readonly { itemId: string; count: number }[]) => {
      const m = new Map<string, number>()
      for (const s of rows) m.set(s.itemId, (m.get(s.itemId) ?? 0) + s.count)
      return m
    }
    const beforeSum = sumByItem(before)
    const result = consumeWithSnapshot(p, intents)
    if (!result.ok) {
      mismatch.push(`run ${k}: rejected ${result.reason}`)
      continue
    }
    if (result.applied !== chosen.length) {
      mismatch.push(`run ${k}: applied ${result.applied} != ${chosen.length}`)
    }
    const afterSum = sumByItem(p.inventory)
    // 同一物品可能分布在多格、被多条意图各扣一次：先按物品把扣除量合计，
    // 再和最终总数比一次，不能逐条拿原总数减 —— 那会重复扣同一笔。
    const deduct = new Map<string, number>()
    for (const intent of intents) {
      const itemId = snap[intent.slot].itemId
      deduct.set(itemId, (deduct.get(itemId) ?? 0) + intent.n)
    }
    for (const [itemId, amount] of deduct) {
      const want = (beforeSum.get(itemId) ?? 0) - amount
      const got = afterSum.get(itemId) ?? 0
      if (got !== want) {
        mismatch.push(`run ${k}: ${itemId} got ${got}, want ${want}`)
      }
    }
    for (const s of p.inventory) {
      if (!Number.isSafeInteger(s.count) || s.count <= 0) {
        mismatch.push(`run ${k}: leftover slot ${s.itemId}/${s.count}`)
      }
    }
  }

  return { ok: mismatch.length === 0, runs: total, mismatch }
}
