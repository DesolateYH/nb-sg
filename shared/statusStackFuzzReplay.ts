/**
 * 状态叠层 fuzz 的确定性回放摘要 —— 把 (seed, count) 与叠层结果压成 32 位摘要，
 * 供 golden 对照与「同种子同结果」的跨次运行回归。
 *
 * 为什么要单独一层：fuzz 的 `deterministic` 只比较同一次调用内的两遍执行，
 * 抓不到跨进程 / 跨版本的序列漂移。摘要把操作表与最终读数一起哈希，
 * 只要生成或叠层语义变了，摘要就会变。纯派生：不存状态、不进协议存档。
 *
 * demo 自创的只有哈希常数与文案格式。
 */
import { statusFuzz, runStatusOps } from './statusStackFuzz'

/** 把一段文本折成 uint32（FNV-1a 变体），同输入同输出 */
function hash(text: string): number {
  let h = 2166136261 >>> 0
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0
  }
  return h >>> 0
}

/** 一份 fuzz 运行的摘要；坏参数不抛错，退化成固定种子的空序列 */
export function fuzzDigest(seed: number, count: number): number {
  const report = statusFuzz(seed, count)
  const trace = runStatusOps(report.ops)
  return hash(JSON.stringify({
    ops: report.ops,
    statuses: trace.statuses,
    ticks: trace.ticks,
    applied: trace.applied,
  }))
}

/** 多种子 golden 表；种子表为空或含非有限数时返回空对象 */
export function fuzzGolden(
  seeds: readonly number[], count: number,
): Record<string, number> {
  if (!Array.isArray(seeds) || seeds.length === 0
    || seeds.some((s) => !Number.isFinite(s))) return {}
  const out: Record<string, number> = {}
  for (const seed of seeds) out[String(seed)] = fuzzDigest(seed, count)
  return out
}

/** 回放校验：摘要必须是 uint32 整数且逐字相等 */
export function fuzzReplayCheck(seed: number, count: number, digest: number): boolean {
  if (!Number.isInteger(digest) || digest < 0 || digest > 0xffffffff) return false
  return fuzzDigest(seed, count) === digest
}

/** 摘要文案；非 uint32 给空串 */
export function fuzzDigestText(digest: number): string {
  if (!Number.isInteger(digest) || digest < 0 || digest > 0xffffffff) return ''
  return `回放摘要 ${digest.toString(16)}`
}
