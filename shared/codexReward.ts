/**
 * 图鉴收集奖励 —— 点亮到几个里程碑就解锁哪几档奖励的纯派生规则。
 *
 * 和成就一样：谁能领、下一档是什么，全部从「点亮条数」现算，两端同值。
 * ⚠ 「领没领过」**不在这里记**：那需要新的存档字段（tier 4，见 DEFERRED.md）。
 * 这个模块只回答「按当前点亮数，哪些档已经达标、下一档还差几条」。
 *
 * ⚠ 五档门槛与奖励数量**全是 demo 自创**（官方没有图鉴奖励）。量级照着
 * 既有经济走：一瓶金创药 30 五铢、一只怪掉 10~65 五铢，所以 100/300 五铢
 * 是「刷了几趟」的零头，不值得为领奖专门去刷。
 */
import { CODEX_TOTAL } from './codexIndex'
import type { ItemId } from './types'
import type { CodexProgress } from './codexProgress'

export interface CodexReward {
  id: string
  name: string
  /** 点亮多少条达标 */
  need: number
  reward: { itemId: ItemId; count: number }
}

export const CODEX_REWARDS: readonly CodexReward[] = [
  { id: 'r5', name: '初识巴郡', need: 5, reward: { itemId: 'jinchuangyao', count: 2 } },
  { id: 'r10', name: '渐入佳境', need: 10, reward: { itemId: 'wuzhu', count: 100 } },
  { id: 'r15', name: '博闻', need: 15, reward: { itemId: 'jinchuangyao', count: 5 } },
  { id: 'r20', name: '广记', need: 20, reward: { itemId: 'wuzhu', count: 300 } },
  { id: 'rAll', name: '图鉴大成', need: CODEX_TOTAL, reward: { itemId: 'huichengfu', count: 3 } },
]

/**
 * 点亮数是外部输入（存档/UI），统一收成非负整数。
 * 与 nextReward / rewardSummary 用同一口径：有限值向下取整，负数与 NaN 当界外。
 * 不一致会让「已达几档」和「下一档还差几条」对同一个 lit 给出互相矛盾的答案。
 */
function cleanCount(v: unknown): number {
  if (!Number.isFinite(v)) return -1
  const n = Math.floor(v as number)
  return n < 0 ? -1 : n
}

/** 已达标的奖励档，按门槛升序 */
export function rewardsAtCount(lit: number): CodexReward[] {
  const n = cleanCount(lit)
  if (n < 0) return []
  return CODEX_REWARDS.filter((r) => r.need <= n)
}

/** 下一档还没达标的奖励；全部达标或非有限输入返回 null */
export function nextReward(lit: number): CodexReward | null {
  if (!Number.isFinite(lit)) return null
  const n = lit > 0 ? Math.floor(lit) : 0
  for (const r of CODEX_REWARDS) if (r.need > n) return r
  return null
}

/** 从进度对象直接取已达档。进度可能是坏值，不抛 */
export function claimableRewards(progress: CodexProgress | null | undefined): CodexReward[] {
  if (!progress || typeof progress !== 'object') return []
  return rewardsAtCount(progress.lit)
}

export interface RewardSummary {
  reached: number
  total: number
  nextNeed: number | null
  remaining: number
}

/** 面板上「奖励 1/5 · 下一档还差 3 条」那一行的数据 */
export function rewardSummary(progress: CodexProgress | null | undefined): RewardSummary {
  // 与 nextReward / rewardsAtCount 同口径：非有限 lit 不是「0 条」而是「无效」，
  // 不能一边说没有下一档、一边又在摘要里给出下一档门槛。
  if (!progress || typeof progress !== 'object' || !Number.isFinite(progress.lit)) {
    return { reached: 0, total: CODEX_REWARDS.length, nextNeed: null, remaining: 0 }
  }
  const lit = Math.max(0, Math.floor(progress.lit))
  const next = nextReward(lit)
  return {
    reached: rewardsAtCount(lit).length,
    total: CODEX_REWARDS.length,
    nextNeed: next ? next.need : null,
    remaining: next ? Math.max(0, next.need - lit) : 0,
  }
}
