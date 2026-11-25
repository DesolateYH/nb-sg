/**
 * 九域任务链 —— 每域两步的跨域任务纯数据层。
 *
 * 主线（storyQuest.ts）讲的是旧巴郡东郊的故事；九域大世界需要一条能带着玩家
 * 走遍九域的路线。这里复用主线的整套论证：表是手写的，判据全部从外部传入的
 * 完成集合现算，纯函数、两端同算，**不进协议、不进存档、不加新 id union**。
 *
 * 每一步的目标对象只能是既有 id 空间里的东西：MOBS 的 type、ITEMS 的 id、
 * borderSegments 的关隘 id、PROVINCES 的域键。门禁 gate 同理取自既有线段，
 * 中州是起点所以没有门禁。任务 id 是普通字符串，不动任何既有联合类型。
 *
 * ⚠ 任务名、目标数、奖励数值全是 demo 自创（官方没有九域任务）。
 */
import { ITEMS } from '../items'
import { MOBS } from '../mobs'
import { PROVINCES, gateLabel, provinceKey, segmentById } from './borderSegments'
export type ProvinceQuestId = string
export type ProvinceObjectiveKind = 'hunt' | 'gather' | 'gate' | 'reach'

export interface ProvinceObjective {
  kind: ProvinceObjectiveKind
  target: string
  need: number
}

export interface ProvinceReward {
  wuzhu: number
  exp: number
}

export interface ProvinceQuestDef {
  id: ProvinceQuestId
  /** 域键，形如 r1c1；中州是 r1c1 */
  province: string
  title: string
  objective: ProvinceObjective
  /** 全部前置完成才解锁；空数组 = 链首 */
  requires: readonly ProvinceQuestId[]
  /** 进这一域要过的关隘 id；中州为 null */
  gate: string | null
  reward: ProvinceReward
  hint: string
}

/**
 * 九域两步，共十八步。大链顺序：
 *   中州 → 天穹 → 北漠 → 东莱 → 西陲 → 东海 → 火山 → 幽墟 → 南疆
 * 每域第二步依赖第一步，下一域第一步依赖上一域第二步 —— 一条不断线的长链。
 */
export const PROVINCE_QUESTS: readonly ProvinceQuestDef[] = [
  {
    id: 'pq-zhongzhou-1', province: 'r1c1', title: '中州启程',
    objective: { kind: 'reach', target: 'r1c1', need: 1 },
    requires: [], gate: null, reward: { wuzhu: 40, exp: 50 },
    hint: '从中州出发，先把这片故土走一遍',
  },
  {
    id: 'pq-zhongzhou-2', province: 'r1c1', title: '竹林试刃',
    objective: { kind: 'hunt', target: 'zhuyeqing', need: 5 },
    requires: ['pq-zhongzhou-1'], gate: null, reward: { wuzhu: 80, exp: 70 },
    hint: '中州西侧竹林，赶走 5 条竹叶青',
  },
  {
    id: 'pq-tianqiong-1', province: 'r0c1', title: '北上天穹',
    objective: { kind: 'gate', target: 'h-r0-c1', need: 1 },
    requires: ['pq-zhongzhou-2'], gate: 'h-r0-c1', reward: { wuzhu: 100, exp: 90 },
    hint: '经天穹关隘北上，踏入天穹域',
  },
  {
    id: 'pq-tianqiong-2', province: 'r0c1', title: '天穹采风',
    objective: { kind: 'gather', target: 'lugen', need: 4 },
    requires: ['pq-tianqiong-1'], gate: 'h-r0-c1', reward: { wuzhu: 120, exp: 100 },
    hint: '天穹溪畔采 4 株芦根',
  },
  {
    id: 'pq-beimo-1', province: 'r0c0', title: '西入北漠',
    objective: { kind: 'gate', target: 'v-r0-c0', need: 1 },
    requires: ['pq-tianqiong-2'], gate: 'v-r0-c0', reward: { wuzhu: 140, exp: 120 },
    hint: '过北漠关隘，走进风沙里',
  },
  {
    id: 'pq-beimo-2', province: 'r0c0', title: '漠中寻铁',
    objective: { kind: 'gather', target: 'chitiekuang', need: 6 },
    requires: ['pq-beimo-1'], gate: 'v-r0-c0', reward: { wuzhu: 160, exp: 140 },
    hint: '北漠沙下挖 6 块赤铁矿',
  },
  {
    id: 'pq-donglai-1', province: 'r0c2', title: '东赴东莱',
    objective: { kind: 'gate', target: 'v-r0-c1', need: 1 },
    requires: ['pq-beimo-2'], gate: 'v-r0-c1', reward: { wuzhu: 180, exp: 160 },
    hint: '穿东莱关隘，往海风方向去',
  },
  {
    id: 'pq-donglai-2', province: 'r0c2', title: '东莱猎貂',
    objective: { kind: 'hunt', target: 'hongdiao', need: 3 },
    requires: ['pq-donglai-1'], gate: 'v-r0-c1', reward: { wuzhu: 200, exp: 180 },
    hint: '东莱林间赶走 3 只红貂',
  },
  {
    id: 'pq-xichui-1', province: 'r1c0', title: '西陲古道',
    objective: { kind: 'gate', target: 'v-r1-c0', need: 1 },
    requires: ['pq-donglai-2'], gate: 'v-r1-c0', reward: { wuzhu: 220, exp: 200 },
    hint: '从中州西侧关隘进入西陲',
  },
  {
    id: 'pq-xichui-2', province: 'r1c0', title: '古道驱猴',
    objective: { kind: 'hunt', target: 'xiaomihou', need: 8 },
    requires: ['pq-xichui-1'], gate: 'v-r1-c0', reward: { wuzhu: 240, exp: 220 },
    hint: '西陲古道上赶走 8 只小猕猴',
  },
  {
    id: 'pq-donghai-1', province: 'r1c2', title: '东渡东海',
    objective: { kind: 'gate', target: 'v-r1-c1', need: 1 },
    requires: ['pq-xichui-2'], gate: 'v-r1-c1', reward: { wuzhu: 260, exp: 240 },
    hint: '过东海关隘，沿着海路走',
  },
  {
    id: 'pq-donghai-2', province: 'r1c2', title: '海滨拾玉',
    objective: { kind: 'gather', target: 'canyu', need: 5 },
    requires: ['pq-donghai-1'], gate: 'v-r1-c1', reward: { wuzhu: 280, exp: 260 },
    hint: '东海滩涂拾 5 片残玉',
  },
  {
    id: 'pq-huoshan-1', province: 'r2c0', title: '南下山火',
    objective: { kind: 'gate', target: 'h-r1-c0', need: 1 },
    requires: ['pq-donghai-2'], gate: 'h-r1-c0', reward: { wuzhu: 300, exp: 280 },
    hint: '经火山关隘南下，注意脚下',
  },
  {
    id: 'pq-huoshan-2', province: 'r2c0', title: '火山取皮',
    objective: { kind: 'gather', target: 'dongwupi', need: 6 },
    requires: ['pq-huoshan-1'], gate: 'h-r1-c0', reward: { wuzhu: 320, exp: 300 },
    hint: '火山地带收 6 张动物皮',
  },
  {
    id: 'pq-youxu-1', province: 'r2c1', title: '探入幽墟',
    objective: { kind: 'gate', target: 'h-r1-c1', need: 1 },
    requires: ['pq-huoshan-2'], gate: 'h-r1-c1', reward: { wuzhu: 340, exp: 320 },
    hint: '从中州南面的关隘探入幽墟',
  },
  {
    id: 'pq-youxu-2', province: 'r2c1', title: '幽墟驱猪',
    objective: { kind: 'hunt', target: 'xiaohongzhu', need: 5 },
    requires: ['pq-youxu-1'], gate: 'h-r1-c1', reward: { wuzhu: 360, exp: 340 },
    hint: '幽墟边缘赶走 5 只小红猪',
  },
  {
    id: 'pq-nanjiang-1', province: 'r2c2', title: '远赴南疆',
    objective: { kind: 'gate', target: 'h-r1-c2', need: 1 },
    requires: ['pq-youxu-2'], gate: 'h-r1-c2', reward: { wuzhu: 380, exp: 360 },
    hint: '过南疆关隘，九域只剩最后一程',
  },
  {
    id: 'pq-nanjiang-2', province: 'r2c2', title: '南疆献笋',
    objective: { kind: 'gather', target: 'zhusun', need: 10 },
    requires: ['pq-nanjiang-1'], gate: 'h-r1-c2', reward: { wuzhu: 400, exp: 400 },
    hint: '南疆竹海采 10 支竹笋，走完九域',
  },
] as const

const BY_ID = new Map<string, ProvinceQuestDef>(PROVINCE_QUESTS.map((q) => [q.id, q]))

/** 按 id 查任务；非字符串 / 原型链键 / 未知 id 返回 null */
export function provinceQuestOf(id: unknown): ProvinceQuestDef | null {
  if (typeof id !== 'string') return null
  return BY_ID.get(id) ?? null
}

/** 某域的任务（新数组，不暴露内部引用）；坏键返回空数组 */
export function questsInProvince(province: unknown): readonly ProvinceQuestDef[] {
  if (typeof province !== 'string') return []
  return PROVINCE_QUESTS.filter((q) => q.province === province)
}

/** 完成集合净化：只收字符串，重复自然去重 */
function completedSet(completed: readonly unknown[]): Set<string> {
  return new Set(Array.isArray(completed)
    ? completed.filter((v): v is string => typeof v === 'string') : [])
}

/** 前置任务。未知 id 返回空数组 */
export function provincePrerequisitesOf(id: unknown): readonly ProvinceQuestId[] {
  const def = provinceQuestOf(id)
  return def ? [...def.requires] : []
}

/** 全部前置完成才解锁；未知任务恒加锁 */
export function provinceUnlocked(id: unknown, completed: readonly unknown[]): boolean {
  const def = provinceQuestOf(id)
  if (!def) return false
  const seen = completedSet(completed)
  return def.requires.every((req) => seen.has(req))
}

/** 可接前沿：已解锁且未完成，按表内声明顺序 */
export function provinceNextQuests(completed: readonly unknown[]): ProvinceQuestId[] {
  const seen = completedSet(completed)
  return PROVINCE_QUESTS
    .filter((q) => !seen.has(q.id) && q.requires.every((req) => seen.has(req)))
    .map((q) => q.id)
}

/** 全通判据 */
export function provinceAllDone(completed: readonly unknown[]): boolean {
  const seen = completedSet(completed)
  return PROVINCE_QUESTS.every((q) => seen.has(q.id))
}

/** 一步任务的计数进度。need 为该步目标数，done 封顶在 need */
export interface ProvinceQuestProgress {
  done: number
  need: number
  ratio: number
  complete: boolean
}

/**
 * 从外部传入的「目标 id → 计数」表现算进度。计数是外部输入：NaN、负数、
 * 有限但超大的 1e308、字符串都要当坏读数丢掉；未知任务退化成全 0。
 * 全程只做整数封顶，不抛异常，两端各算各的同值。
 */
export function provinceQuestProgress(
  id: unknown, counts: Record<string, unknown> | null | undefined,
): ProvinceQuestProgress {
  const def = provinceQuestOf(id)
  if (!def) return { done: 0, need: 0, ratio: 0, complete: false }
  const need = def.objective.need
  let raw = 0
  if (counts && typeof counts === 'object' && !Array.isArray(counts)) {
    const v = Object.prototype.hasOwnProperty.call(counts, def.objective.target)
      ? counts[def.objective.target] : undefined
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
      const n = Math.floor(v)
      // 1e308 这类「参数有限、floor 后越界」的坏读数按 0，别让它被封顶成完成
      if (Number.isSafeInteger(n)) raw = n
    }
  }
  const done = Math.min(need, raw)
  return {
    done,
    need,
    ratio: need > 0 ? done / need : 0,
    complete: need > 0 && done >= need,
  }
}

const own = (table: object, key: string): boolean =>
  Object.prototype.hasOwnProperty.call(table, key)

function objectiveTargetExists(kind: string, target: string): boolean {
  switch (kind) {
    case 'hunt': return own(MOBS, target)
    case 'gather': return own(ITEMS, target)
    case 'gate': return segmentById(target) !== null
    case 'reach': return PROVINCES.some((p) => p.key === target)
    default: return false
  }
}

/**
 * 任务表自检：把每一处引用（域键、前置、目标 id、关隘、奖励）查一遍，
 * 坏表返回可读问题清单而不是让某一步永远解锁不了。可传入替换表验证「抓得到」。
 */
export function validateProvinceQuests(
  quests: readonly ProvinceQuestDef[] = PROVINCE_QUESTS,
): string[] {
  const problems: string[] = []
  const ids = quests.map((q) => q.id)
  const idSet = new Set(ids)
  if (idSet.size !== ids.length) problems.push('任务 id 重复')
  const provinceKeys = new Set(PROVINCES.map((p) => p.key))

  for (const q of quests) {
    if (!provinceKeys.has(q.province)) problems.push(`${q.id}: 域 ${q.province} 不存在`)
    for (const req of q.requires) {
      if (req === q.id) problems.push(`${q.id}: 前置依赖自身`)
      else if (!idSet.has(req)) problems.push(`${q.id}: 前置 ${req} 不存在`)
    }
    const o = q.objective
    if (!Number.isInteger(o.need) || o.need <= 0) problems.push(`${q.id}: need 非法`)
    if (typeof o.target !== 'string' || !objectiveTargetExists(o.kind, o.target)) {
      problems.push(`${q.id}: 目标 ${o.kind}/${o.target} 查不到`)
    }
    if (q.gate !== null) {
      const seg = typeof q.gate === 'string' ? segmentById(q.gate) : null
      if (!seg) problems.push(`${q.id}: 门禁 ${String(q.gate)} 不存在`)
      else if (!new Set([provinceKey(seg.a), provinceKey(seg.b)]).has(q.province)) {
        problems.push(`${q.id}: 门禁 ${q.gate} 不连 ${q.province}`)
      }
    }
    if (!Number.isFinite(q.reward.wuzhu) || q.reward.wuzhu < 0
      || !Number.isFinite(q.reward.exp) || q.reward.exp < 0) {
      problems.push(`${q.id}: 奖励非法`)
    }
  }

  // 前置环检测（三色 DFS）；有环时留灰，报一次即可，不死循环
  const color = new Map<string, 0 | 1 | 2>()
  const visit = (id: string): boolean => {
    if (color.get(id) === 1) return true
    if (color.get(id) === 2) return false
    color.set(id, 1)
    const q = quests.find((x) => x.id === id)
    for (const req of q?.requires ?? []) {
      if (idSet.has(req) && visit(req)) return true
    }
    color.set(id, 2)
    return false
  }
  if (ids.some((id) => visit(id))) problems.push('前置依赖存在环')
  return problems
}

function objectiveTargetName(kind: string, target: string): string {
  switch (kind) {
    case 'hunt': return own(MOBS, target) ? MOBS[target as keyof typeof MOBS].name : '未知怪物'
    case 'gather': return own(ITEMS, target) ? ITEMS[target as keyof typeof ITEMS].name : '未知物品'
    case 'gate': {
      const s = segmentById(target)
      return s ? gateLabel(s) : '未知关隘'
    }
    case 'reach': return PROVINCES.find((p) => p.key === target)?.name ?? '未知域'
    default: return '未知目标'
  }
}

/** 一句「这一步做什么」，名字全部取自既有表；未知任务返回空串 */
export function provinceQuestObjectiveText(id: unknown): string {
  const def = provinceQuestOf(id)
  if (!def) return ''
  const { kind, target, need } = def.objective
  const name = objectiveTargetName(kind, target)
  switch (kind) {
    case 'hunt': return `赶走 ${need} 只${name}`
    case 'gather': return `采集 ${need} 份${name}`
    case 'gate': return `穿过${name}`
    case 'reach': return `踏勘${name}`
    default: return ''
  }
}

/** 奖励一行；坏读数按 0，不产出 NaN 文案 */
export function provinceQuestRewardText(id: unknown): string {
  const def = provinceQuestOf(id)
  if (!def) return ''
  const w = Number.isFinite(def.reward.wuzhu) ? def.reward.wuzhu : 0
  const e = Number.isFinite(def.reward.exp) ? def.reward.exp : 0
  return `五铢 ${w} · 经验 ${e}`
}

export interface ProvinceQuestRow {
  id: ProvinceQuestId
  title: string
  status: 'done' | 'available' | 'locked'
  objective: string
  gate: string
  reward: string
}

/** 任务日志：按链序给每一步的状态与目标文案，坏完成集合退化成链首可接 */
export function provinceQuestJournal(completed: readonly unknown[]): ProvinceQuestRow[] {
  const seen = completedSet(completed)
  return PROVINCE_QUESTS.map((q) => ({
    id: q.id,
    title: q.title,
    status: seen.has(q.id) ? 'done' : (q.requires.every((r) => seen.has(r)) ? 'available' : 'locked'),
    objective: provinceQuestObjectiveText(q.id),
    gate: q.gate
      ? (() => { const s = segmentById(q.gate!); return s ? gateLabel(s) : '未知关隘' })()
      : '中州起点',
    reward: provinceQuestRewardText(q.id),
  }))
}

/** 引导行：下一条任务 + 当前进度；全通给收尾语，坏计数不产出 NaN */
export function provinceQuestGuide(
  completed: readonly unknown[], counts: Record<string, unknown> | null | undefined,
): string {
  if (provinceAllDone(completed)) return '九域已走遍，任务链全通'
  const next = provinceNextQuests(completed)[0]
  if (!next) return ''
  const p = provinceQuestProgress(next, counts)
  return `下一站：${provinceQuestOf(next)!.title}　${provinceQuestObjectiveText(next)}（${p.done}/${p.need}）`
}

/** 全链拓扑序（Kahn），同层按声明顺序；环里的节点按声明顺序补尾，不死循环 */
export function provinceChainOrder(): ProvinceQuestId[] {
  const ids = PROVINCE_QUESTS.map((q) => q.id)
  const indeg = new Map(ids.map((id) => [id, 0]))
  for (const q of PROVINCE_QUESTS) {
    for (const req of q.requires) {
      if (indeg.has(req) && indeg.has(q.id)) indeg.set(q.id, (indeg.get(q.id) ?? 0) + 1)
    }
  }
  const queue = ids.filter((id) => (indeg.get(id) ?? 0) === 0)
  const out: ProvinceQuestId[] = []
  while (queue.length > 0) {
    const id = queue.shift()!
    out.push(id)
    indeg.delete(id)
    for (const q of PROVINCE_QUESTS) {
      if (!q.requires.includes(id)) continue
      const left = (indeg.get(q.id) ?? 0) - 1
      if (indeg.has(q.id)) {
        if (left <= 0) { indeg.set(q.id, 0); queue.push(q.id) }
        else indeg.set(q.id, left)
      }
    }
  }
  for (const id of ids) if (!out.includes(id)) out.push(id)
  return out
}

/** 链序与任务表审计结果，供启动自检与 falsifier 复用 */
export interface ProvinceQuestAudit {
  quests: number
  provinces: number
  uniqueIds: number
  chainComplete: boolean
  requiresRespected: boolean
  gatesValid: boolean
  tableClean: boolean
  ok: boolean
}

/** 结构不变量审计：十八步/九域、拓扑序无遗漏、前置在前、门禁连域、表引用干净 */
export function auditProvinceQuests(): ProvinceQuestAudit {
  const order = provinceChainOrder()
  const quests = PROVINCE_QUESTS.length
  const provinces = new Set(PROVINCE_QUESTS.map((q) => q.province)).size
  const uniqueIds = new Set(PROVINCE_QUESTS.map((q) => q.id)).size
  const chainComplete = order.length === quests && new Set(order).size === quests
  const pos = new Map(order.map((id, i) => [id, i]))
  let requiresRespected = true
  for (const q of PROVINCE_QUESTS) {
    for (const req of q.requires) {
      if ((pos.get(req) ?? -1) >= (pos.get(q.id) ?? Infinity)) requiresRespected = false
    }
  }
  let gatesValid = true
  for (const q of PROVINCE_QUESTS) {
    if (q.gate === null) {
      if (q.province !== 'r1c1') gatesValid = false
    } else {
      const s = segmentById(q.gate)
      if (!s || !new Set([provinceKey(s.a), provinceKey(s.b)]).has(q.province)) gatesValid = false
    }
  }
  const tableClean = validateProvinceQuests().length === 0
  return {
    quests,
    provinces,
    uniqueIds,
    chainComplete,
    requiresRespected,
    gatesValid,
    tableClean,
    ok: quests === 18 && provinces === 9 && uniqueIds === quests && chainComplete
      && requiresRespected && gatesValid && tableClean,
  }
}
