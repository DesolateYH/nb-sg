/**
 * 连招边界层 —— 把既有 combo / skillChain 的时间窗与加成判据补齐边界覆盖。
 *
 * 既有 advanceCombo 已经处理了大部分脏输入，但它的窗口比较是裸浮点、状态
 * 直接信任调用方传来的 count/lastAt；本模块在**不改既有函数**的前提下加一层：
 *   - 时间窗用 1e-9 容差，避免 3 秒边界被浮点误差判成超窗；
 *   - 状态先归一化（count 夹到合法区间、lastAt/lastSlot 收窄）再委托原函数；
 *   - 连招 × 组合技加成按整数基点计算，避免 double 连乘后被 floor 吞掉 1 点。
 *
 * 纯数据、不进协议、不落存档；两端从同一输入各算各的。所有数值 demo 自创。
 */
import {
  COMBO_MAX, COMBO_WINDOW_S, advanceCombo, emptyCombo, type ComboState,
} from './combo'
import { CHAIN_DEFS, chainBonus, chainLabel } from './skillChain'

/** 窗口边界容差（秒）：只补浮点误差，不真正延长连招窗口。 */
export const COMBO_EPS = 1e-9

/**
 * 时刻 t 是否仍在上一招的窗口内。非有限、时间倒流、无上一招都判关；
 * `t - lastAt <= 窗口 + EPS` 把恰好落在边界的采样算作窗口内。
 */
export function comboWindowOpen(now: number, lastAt: number): boolean {
  if (!Number.isFinite(now) || !Number.isFinite(lastAt)) return false
  const delta = now - lastAt
  if (!Number.isFinite(delta) || delta < 0) return false
  return delta <= COMBO_WINDOW_S + COMBO_EPS
}

/**
 * 把外部状态收窄成合法 ComboState：count 向下取整后夹到 [1, COMBO_MAX]，
 * lastAt 非有限归 0，lastSlot 非整数归 -1（普攻哨兵）。count<=0 视为未起手。
 */
export function normalizeComboState(state: ComboState | null | undefined): ComboState {
  if (!state || typeof state !== 'object') return emptyCombo()
  const rawCount = Number.isFinite(state.count) ? Math.floor(state.count) : 0
  const count = Math.max(0, Math.min(COMBO_MAX, rawCount))
  const lastAt = Number.isFinite(state.lastAt) ? state.lastAt : 0
  const lastSlot = Number.isInteger(state.lastSlot) ? state.lastSlot : -1
  return { count, lastAt, lastSlot }
}

/**
 * 归一化状态后委托既有 advanceCombo —— 行为口径与服务端/客户端一致，
 * 只在入口多一层守门，不另写一份推进逻辑。坏时刻按 0、坏槽位按 -1 处理。
 */
export function comboStep(
  state: ComboState | null | undefined, now: number, slot: number,
): ComboState {
  const t = Number.isFinite(now) ? now : 0
  const s = Number.isInteger(slot) ? slot : -1
  return advanceCombo(normalizeComboState(state), t, s)
}

/** 连击档位对应的整数基点（每多一连 +500bp，1 连不加成）。 */
export function comboBasisPoints(count: number): number {
  const n = Number.isFinite(count) ? Math.floor(count) : 0
  const capped = Math.max(0, Math.min(COMBO_MAX, n))
  return Math.max(0, capped - 1) * 500
}

/** 组合技的整数基点：不成链返回 0，成链按 CHAIN_DEFS 的 bonus 四舍五入。 */
export function chainBasisPoints(from: string, to: string): number {
  const mul = chainBonus(from, to)
  if (mul === 1) return 0
  const c = CHAIN_DEFS.find((d) => d.from === from && d.to === to)
  return c ? Math.round(c.bonus * 10000) : 0
}

/**
 * 连招 × 组合技的总伤害。先把两个倍率换成整数基点再相加，一次乘除取整，
 * 避免 `d * 1.1 * 1.15` 在边界上比精确值小一 ULP 被 Math.floor 吞掉。
 * 非法伤害归零，结果封顶在安全整数。
 */
export function comboEdgeDamage(
  damage: number, state: ComboState | null | undefined, from: string, to: string,
): number {
  const d = Number.isSafeInteger(damage) && damage > 0 ? damage : 0
  const bp = 10000 + comboBasisPoints(state?.count ?? 0) + chainBasisPoints(from, to)
  const result = Math.floor((d * bp) / 10000)
  // 大伤害乘加成会越过安全整数：封顶而不是归零，否则满级一击反而打 0。
  if (!Number.isFinite(result) || result > Number.MAX_SAFE_INTEGER) {
    return Number.MAX_SAFE_INTEGER
  }
  return result
}

// ---------- 与既有连招数据的集成 ----------

/**
 * 一次出招的「推进 + 结算」：先用 comboStep 更新连击，再用更新后的档位与链
 * 算伤害。分步调用与单调用必须逐位一致，避免两端各自拼装时漏掉一步。
 */
export function comboCastDamage(
  damage: number, state: ComboState | null | undefined,
  now: number, slot: number, from: string, to: string,
): number {
  const stepped = comboStep(state, now, slot)
  return comboEdgeDamage(damage, stepped, from, to)
}

/** 连环文案复用既有 chainLabel，连击档位从同一份归一化状态取。 */
export function comboChainText(
  state: ComboState | null | undefined, from: string, to: string,
): string {
  const label = chainLabel(from, to) || '未成链'
  const count = normalizeComboState(state).count
  return `${label} · ${count} 连`
}

// ---------- 派生 / 呈现 ----------

export interface ComboBoundaryRow {
  name: string
  value: string
  tone: 'good' | 'warn' | 'muted'
}

/** 四格连招读数：连击档、窗口余秒、连招加成、组合技加成，全从同一状态派生。 */
export function comboBoundaryRows(
  state: ComboState | null | undefined, now: number, from: string, to: string,
): ComboBoundaryRow[] {
  const s = normalizeComboState(state)
  const open = comboWindowOpen(now, s.lastAt)
  const comboPct = comboBasisPoints(s.count) / 100
  const chainPct = chainBasisPoints(from, to) / 100
  const remain = open
    ? Math.max(0, COMBO_WINDOW_S - (now - s.lastAt)).toFixed(1) + 's'
    : '已断'
  return [
    { name: '连击', value: `${s.count} 连`, tone: s.count > 0 ? 'good' : 'muted' },
    { name: '窗口', value: remain, tone: open ? 'good' : 'warn' },
    { name: '连招加成', value: `+${comboPct}%`, tone: comboPct > 0 ? 'good' : 'muted' },
    { name: '组合技', value: chainPct > 0 ? `+${chainPct}%` : '未成链',
      tone: chainPct > 0 ? 'good' : 'muted' },
  ]
}

/** 一行连招概览文案。 */
export function comboBoundaryText(
  state: ComboState | null | undefined, now: number, from: string, to: string,
): string {
  return comboBoundaryRows(state, now, from, to)
    .map((r) => `${r.name} ${r.value}`)
    .join(' · ')
}

// ---------- 不变量审计 ----------

export interface ComboBoundaryAudit {
  ok: boolean
  samples: number
  mismatch: string[]
}

/** 固定种子 LCG：审计可复现，调用顺序不影响结果。 */
function auditRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * 对连招边界层做确定性一致性抽查：静态守则（窗口端点、基点档位、链表）
 * 每次都查；随机样本检查窗口判据、状态归一化、连击封顶、伤害单调与封顶、
 * 单调用等于分步、四格读数与文本同源。samples 非整数 / 负数按 0，上限 1000。
 */
export function comboBoundaryAudit(samples = 200): ComboBoundaryAudit {
  const total = Number.isInteger(samples) ? Math.max(0, Math.min(1000, samples)) : 0
  const mismatch: string[] = []

  if (!comboWindowOpen(13, 10) || comboWindowOpen(13.0001, 10)) {
    mismatch.push('window static')
  }
  if (comboBasisPoints(3) !== 1000 || comboBasisPoints(100) !== 2000) {
    mismatch.push('combo bp static')
  }
  if (chainBasisPoints('旋风箭', '追风逐电') !== 1500 ||
      chainBasisPoints('constructor', 'toString') !== 0) {
    mismatch.push('chain bp static')
  }
  if (comboEdgeDamage(100, { count: 3 } as ComboState, '', '') !== 110) {
    mismatch.push('damage static')
  }

  const rand = auditRng(0x51c0b0a)
  const pairs: Array<[string, string]> = [
    ['', ''], ...CHAIN_DEFS.map((d) => [d.from, d.to] as [string, string]),
  ]
  for (let k = 0; k < total; k++) {
    const now = Math.floor(rand() * 10000)
    // 远离 3 秒边界生成差值，避免 EPS 容差让"独立判据"与实现撞在一起。
    const roll = rand()
    const delta = roll < 0.45 ? rand() * 2.9
      : roll < 0.9 ? 3.1 + rand() * 2 : -rand() * 2
    const lastAt = now - delta
    const state: ComboState = {
      count: Math.floor(rand() * 8) - 1,
      lastAt,
      lastSlot: Math.floor(rand() * 4) - 1,
    }
    const slot = state.lastSlot + 1

    const open = comboWindowOpen(now, lastAt)
    const wantOpen = delta >= 0 && delta <= COMBO_WINDOW_S
    if (open !== wantOpen) mismatch.push(`sample ${k}: window drift`)

    const norm = normalizeComboState(state)
    if (norm.count < 0 || norm.count > COMBO_MAX || !Number.isInteger(norm.lastSlot)) {
      mismatch.push(`sample ${k}: normalize bounds`)
    }
    const stepped = comboStep(state, now, slot)
    if (stepped.count < 1 || stepped.count > COMBO_MAX) {
      mismatch.push(`sample ${k}: combo cap`)
    }
    if (JSON.stringify(comboStep(state, now, slot)) !== JSON.stringify(stepped)) {
      mismatch.push(`sample ${k}: combo nondeterministic`)
    }

    const d = 1 + Math.floor(rand() * 10000)
    const [from, to] = pairs[Math.floor(rand() * pairs.length)]
    const dmg = comboEdgeDamage(d, stepped, from, to)
    if (!Number.isSafeInteger(dmg) || dmg < d || dmg > Number.MAX_SAFE_INTEGER) {
      mismatch.push(`sample ${k}: damage monotonic`)
    }
    if (comboCastDamage(d, state, now, slot, from, to) !== dmg) {
      mismatch.push(`sample ${k}: step+settle drift`)
    }
    if (comboBasisPoints(stepped.count) > 2000 ||
        chainBasisPoints(from, to) > 2000) {
      mismatch.push(`sample ${k}: bp bounds`)
    }

    const rows = comboBoundaryRows(state, now, from, to)
    const text = comboBoundaryText(state, now, from, to)
    if (rows.length !== 4 || !rows.every((r) => text.includes(`${r.name} ${r.value}`))) {
      mismatch.push(`sample ${k}: presentation drift`)
    }
  }

  return { ok: mismatch.length === 0, samples: total, mismatch }
}
