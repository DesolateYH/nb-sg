/**
 * 域 BOSS —— 把既有「世界 BOSS」的时间窗玩法铺到九域上。
 *
 * 权威时间轴仍是快照里的 tick（20Hz），两端从同一 tick 各算各的，不进协议、
 * 不落存档。既有 shared/worldBoss.ts 只管旧图那六只常驻精英里的一只；这里按
 * 九域各配一只，按周期轮换开哪一只，倍率沿用 WORLD_BOSS，名字/类型取自既有
 * MOBS —— 不新增 MobType、不新增刷怪点、不碰服务端结算。
 *
 * ⚠ 九域 BOSS 的分配、周期（300 秒）、窗口（90 秒）、隔轮与倍率全部 demo 自创，
 * 官方没有世界 BOSS 系统；数值量级沿用既有 WORLD_BOSS。
 */
import { TICK_RATE } from '../constants'
import { MOBS } from '../mobs'
import { WORLD_BOSS } from '../worldBoss'
import { bossBaseReward, bossRewardShare, type BossReward } from '../worldBossReward'
import { PROVINCES, provinceAt, provinceOf, type ProvinceId } from './provinces'
import type { MobType } from '../types'

/** 一轮 300 秒、窗口 90 秒，与旧世界 BOSS 同节奏。 */
export const TICKS_PER_BOSS_CYCLE = TICK_RATE * 300
export const BOSS_WINDOW_TICKS = TICK_RATE * 90
/** 每隔几轮开一次（偶数轮开），与旧世界 BOSS 一致。 */
export const BOSS_EVERY_N_CYCLES = WORLD_BOSS.everyNCycles

export interface BossConfig {
  provinceId: ProvinceId
  name: string
  mobType: MobType
  hpMul: number
  expMul: number
  dropRolls: number
}

/**
 * 九域 BOSS 的怪物类型分配（demo 自创）。全部来自既有 MobType，不扩充枚举；
 * 名字由 MOBS 现取，改怪物表时自动跟随，不在本模块另抄一份。
 */
const MOB_OF: Record<ProvinceId, MobType> = {
  beimo: 'hongdiao', tianqiong: 'xiaohongzhu', donglai: 'xiaohongzhu',
  xichui: 'hongdiao', zhongzhou: 'zhuyeqing', donghai: 'xiaomihou',
  huoshan: 'hongdiao', youxu: 'xiaomihou', nanjiang: 'zhuyeqing',
}

/** 按域 id 取 BOSS 配置；未知 id / 原型链键返回 null。 */
export function bossConfigOf(id: string): BossConfig | null {
  const p = provinceOf(id)
  if (!p) return null
  const mobType = MOB_OF[p.id]
  const mobName = MOBS[mobType]?.name ?? ''
  return {
    provinceId: p.id,
    name: `${p.name}守关·${mobName}`,
    mobType,
    hpMul: WORLD_BOSS.hpMul,
    expMul: WORLD_BOSS.expMul,
    dropRolls: WORLD_BOSS.dropRolls,
  }
}

/**
 * 轮次（折回非负域，保证负 tick 也稳定），坏 tick 返回 null。
 * 超出安全整数的 tick 必须拒：tick/周期 与取模都会丢精度，曾把一个超大值
 * 算成"开启轮"从而刷出一只假 BOSS。这里先挡在入口，宁可关窗也不误开。
 */
function cycleOf(tick: number): number | null {
  if (!Number.isFinite(tick) || Math.abs(tick) > Number.MAX_SAFE_INTEGER) return null
  const raw = Math.floor(tick / TICKS_PER_BOSS_CYCLE)
  return ((raw % 1e9) + 1e9) % 1e9
}

export interface BossWindow {
  cycle: number
  /** 是否开启（偶数轮且落在窗口内） */
  open: boolean
  /** 轮内 tick，落在 [0, TICKS_PER_BOSS_CYCLE) */
  into: number
  /** 窗口剩余 tick，关闭轮为 0 */
  remain: number
}

/** 当前 tick 的 BOSS 窗口读数；坏 tick 退成第 0 轮关闭态。 */
export function bossWindowAt(tick: number): BossWindow {
  const cycle = cycleOf(tick)
  if (cycle === null) return { cycle: 0, open: false, into: 0, remain: 0 }
  const t = Math.floor(tick)
  const into = ((t % TICKS_PER_BOSS_CYCLE) + TICKS_PER_BOSS_CYCLE) % TICKS_PER_BOSS_CYCLE
  const openCycle = cycle % BOSS_EVERY_N_CYCLES === 0
  const open = openCycle && into < BOSS_WINDOW_TICKS
  return {
    cycle,
    open,
    into,
    remain: open ? BOSS_WINDOW_TICKS - into : 0,
  }
}

/** 当前轮开启时轮到哪一域；关闭轮返回 null。 */
export function activeProvinceAt(tick: number): ProvinceId | null {
  const w = bossWindowAt(tick)
  if (!w.open) return null
  const index = Math.floor(w.cycle / BOSS_EVERY_N_CYCLES) % PROVINCES.length
  return PROVINCES[index]?.id ?? null
}

export interface ProvinceBoss {
  id: string
  provinceId: ProvinceId
  name: string
  mobType: MobType
  hpMul: number
  expMul: number
  dropRolls: number
  /** 窗口剩余 tick */
  remain: number
}

/**
 * 某一域此刻的 BOSS；只有开启轮、窗口内、且轮到该域时才返回实例。
 * 任一条件不满足都返回 null（不是抛），与既有 worldBossAt 同一守门风格。
 */
export function provinceBossAt(tick: number, id: string): ProvinceBoss | null {
  const active = activeProvinceAt(tick)
  if (!active || active !== id) return null
  const cfg = bossConfigOf(active)
  if (!cfg) return null
  const w = bossWindowAt(tick)
  return {
    id: `prov-boss-${w.cycle}-${active}`,
    provinceId: cfg.provinceId,
    name: cfg.name,
    mobType: cfg.mobType,
    hpMul: cfg.hpMul,
    expMul: cfg.expMul,
    dropRolls: cfg.dropRolls,
    remain: w.remain,
  }
}

// ---------- 与既有数据的集成 ----------

/**
 * 该域 BOSS 的击杀分账：奖池与切分都复用既有 worldBossReward，不在本模块另算
 * 经验/五铢。没有 BOSS、坏贡献比一律拿零份，与 bossRewardShare 的守门一致。
 */
export function bossRewardFor(
  tick: number, id: string, level: number, my: number, total: number,
): BossReward {
  const boss = provinceBossAt(tick, id)
  if (!boss) return { exp: 0, wuzhu: 0, dropRolls: 0 }
  const base = bossBaseReward(
    { ...boss, spawnId: '', x: 0, y: 0 }, level,
  )
  return bossRewardShare(base, my, total)
}

/** 全域坐标 → 所在域 → 该域 BOSS；域外 / 坏坐标返回 null。 */
export function provinceBossAtWorldPos(
  tick: number, x: number, y: number,
): ProvinceBoss | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  const p = provinceAt(x, y)
  if (!p) return null
  return provinceBossAt(tick, p.id)
}

// ---------- 派生 / 呈现 ----------

/** 一行状态读数：窗口内给首领名与剩余秒，否则给「本轮无 BOSS」。 */
export function bossStatusText(tick: number, id: string): string {
  const boss = provinceBossAt(tick, id)
  if (!boss) {
    return `${provinceOf(id)?.name ?? '未知域'}：本轮无 BOSS`
  }
  return `${boss.name} 剩余 ${Math.ceil(boss.remain / TICK_RATE)}s`
}

/**
 * 夕计时：窗口内报本场剩余，关闭轮报距下一个开启轮起点的秒数。
 * 奇数轮先等本轮结束、再等一整轮，所以补一个周期。
 */
export function bossCountdownText(tick: number, _id: string): string {
  const w = bossWindowAt(tick)
  if (w.open) return `剩余 ${Math.ceil(w.remain / TICK_RATE)}s`
  let wait = TICKS_PER_BOSS_CYCLE - w.into
  if (w.cycle % BOSS_EVERY_N_CYCLES !== 0) wait += TICKS_PER_BOSS_CYCLE
  return `距开启 ${Math.ceil(wait / TICK_RATE)}s`
}

export interface BossLegendRow {
  provinceId: ProvinceId
  provinceName: string
  bossName: string
  mobType: MobType
  hpMul: number
  expMul: number
  dropRolls: number
}

/** 九域 BOSS 图例：一行一域，名字/类型/倍率全从既有表与配置派生。 */
export function bossLegendRows(): BossLegendRow[] {
  return PROVINCES.map((p) => {
    const cfg = bossConfigOf(p.id)!
    return {
      provinceId: p.id,
      provinceName: p.name,
      bossName: cfg.name,
      mobType: cfg.mobType,
      hpMul: cfg.hpMul,
      expMul: cfg.expMul,
      dropRolls: cfg.dropRolls,
    }
  })
}

// ---------- 不变量审计 ----------

export interface WorldBossAudit {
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
 * 对域 BOSS 层做确定性一致性抽查：静态表（九域配置、图例、倍率）每次都查；
 * 随机样本检查窗口读数有界、开窗只在偶数轮、开域才有实例且只此一域、
 * 分账不超过满额、状态/倒计时文案与窗口同判、同输入两次派生完全相同。
 * samples 非整数 / 负数按 0，上限 1000 防跑飞。
 */
export function worldBossAudit(samples = 200): WorldBossAudit {
  const total = Number.isInteger(samples) ? Math.max(0, Math.min(1000, samples)) : 0
  const mismatch: string[] = []
  const mobTypes = new Set(['zhuyeqing', 'xiaomihou', 'hongdiao', 'xiaohongzhu'])

  const legend = bossLegendRows()
  if (legend.length !== PROVINCES.length) mismatch.push('legend length')
  for (const row of legend) {
    const cfg = bossConfigOf(row.provinceId)
    if (!cfg || !mobTypes.has(cfg.mobType)) mismatch.push(`config ${row.provinceId}`)
    if (cfg && (cfg.hpMul <= 0 || cfg.expMul <= 0 || cfg.dropRolls <= 0)) {
      mismatch.push(`multiplier ${row.provinceId}`)
    }
    if (row.bossName !== cfg?.name) mismatch.push(`legend name ${row.provinceId}`)
  }

  const rand = auditRng(0x30515a7)
  for (let k = 0; k < total; k++) {
    const tick = rand() < 0.2
      ? -Math.floor(rand() * 4 * TICKS_PER_BOSS_CYCLE)
      : Math.floor(rand() * (Number.MAX_SAFE_INTEGER - 4 * TICKS_PER_BOSS_CYCLE))
    const w = bossWindowAt(tick)
    if (w.into < 0 || w.into >= TICKS_PER_BOSS_CYCLE ||
        w.remain < 0 || w.remain > BOSS_WINDOW_TICKS) {
      mismatch.push(`sample ${k}: window bounds`)
    }
    if (!w.open && w.remain !== 0) mismatch.push(`sample ${k}: closed remain`)
    if (w.open && w.cycle % BOSS_EVERY_N_CYCLES !== 0) {
      mismatch.push(`sample ${k}: odd open`)
    }

    const active = activeProvinceAt(tick)
    if (w.open && !active) mismatch.push(`sample ${k}: open without active`)
    if (!w.open && active) mismatch.push(`sample ${k}: closed with active`)
    const boss = active ? provinceBossAt(tick, active) : null
    if (active && !boss) mismatch.push(`sample ${k}: active without boss`)
    if (boss && boss.remain !== w.remain) mismatch.push(`sample ${k}: remain drift`)
    if (boss && boss.provinceId !== active) mismatch.push(`sample ${k}: province drift`)
    const other = PROVINCES.find((p) => p.id !== active)
    if (other && provinceBossAt(tick, other.id)) {
      mismatch.push(`sample ${k}: second boss`)
    }

    if (boss) {
      const full = bossRewardFor(tick, active!, 12, 100, 100)
      const part = bossRewardFor(tick, active!, 12, 30, 100)
      if (![full.exp, full.wuzhu, full.dropRolls].every(
        (v) => Number.isSafeInteger(v) && v >= 0,
      ) || part.exp > full.exp || part.wuzhu > full.wuzhu) {
        mismatch.push(`sample ${k}: reward share`)
      }
      const text = bossStatusText(tick, active!)
      if (!text.includes(boss.name) || !text.includes('剩余')) {
        mismatch.push(`sample ${k}: status text`)
      }
    } else {
      if (!bossStatusText(tick, 'beimo').includes('无')) {
        mismatch.push(`sample ${k}: closed status text`)
      }
    }
    const countdown = bossCountdownText(tick, 'beimo')
    if (!countdown.startsWith(w.open ? '剩余' : '距开启')) {
      mismatch.push(`sample ${k}: countdown`)
    }

    const bossAgain = active ? provinceBossAt(tick, active) : null
    if (JSON.stringify(bossWindowAt(tick)) !== JSON.stringify(w) ||
        JSON.stringify(bossAgain) !== JSON.stringify(boss) ||
        activeProvinceAt(tick) !== active) {
      mismatch.push(`sample ${k}: non-deterministic`)
    }
  }

  return { ok: mismatch.length === 0, samples: total, mismatch }
}
