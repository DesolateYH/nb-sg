import { hash01 } from './lifeByproduct'

/**
 * 加工品品质 —— 同一张方子也能出不同成色的货。
 *
 * ⚠ 全部数值 demo 自创：官方考据文档 qq-sanguo-official-data.md §5 把生活技能
 * 列为缺口，没有品质品级数据，这里按玩法定三档：普通 / 优良 / 精良。
 * 品质由「种子 + 专精 + 工具档位」现算，是确定式的：同一个种子两端同结果，
 * 不会「客户端说精良、背包里是普通」。专精与工具只**加分**，不会把高档拉低。
 *
 * 纯函数，不进协议 / 不进存档。品质只影响展示价值与副产品几率的读数，
 * 不新增物品 id / 协议字段 —— 想让品质真正进存档要另开一轮（见 DEFERRED.md）。
 */

export const QUALITIES: readonly string[] = ['普通', '优良', '精良']

function clampInt(v: unknown, min: number, max: number): number {
  if (typeof v !== 'number' || !Number.isSafeInteger(v)) return min
  return Math.max(min, Math.min(max, v))
}

/** 优良 / 精良的门槛（按 0..999 的整数分） */
const GOOD_AT = 750
const FINE_AT = 980

/**
 * 一次加工的品质。种子经 hash01 折到 [0,1) 再乘 1000取整，
 * 加上专精(每级 8) 与工具档位(每档 12) 的加成。
 */
export function qualityOf(seed: unknown, mastery: unknown, toolTier: unknown): string {
  const base = typeof seed === 'number' && Number.isFinite(seed)
    ? Math.floor(hash01(seed) * 1000) : 0
  const m = clampInt(mastery, 1, 10)
  const tier = clampInt(toolTier, 0, 4)
  const score = base + (m - 1) * 8 + tier * 12
  if (score >= FINE_AT) return '精良'
  if (score >= GOOD_AT) return '优良'
  return '普通'
}

/** 品质对应的整数价值百分比；未知品质退 100（不加不减） */
export function qualityValuePct(quality: unknown): number {
  if (typeof quality !== 'string' || !QUALITIES.includes(quality)) return 100
  if (quality === '精良') return 135
  if (quality === '优良') return 115
  return 100
}

/** 一件基础价值的东西按品质折算后的五铢；坏价值给 0 */
export function qualityValue(base: unknown, quality: unknown): number {
  if (typeof base !== 'number' || !Number.isFinite(base) || base < 0) return 0
  const v = Math.round((base * qualityValuePct(quality)) / 100)
  return Number.isSafeInteger(v) ? v : 0
}

/** 品质给副产品几率的百分点加成 */
export function qualityByproductBonusPct(quality: unknown): number {
  if (typeof quality !== 'string' || !QUALITIES.includes(quality)) return 0
  if (quality === '精良') return 10
  if (quality === '优良') return 5
  return 0
}

/** 品质文案；未知品质给空串 */
export function qualityLine(quality: unknown): string {
  if (typeof quality !== 'string' || !QUALITIES.includes(quality)) return ''
  return `${quality}（价值 +${qualityValuePct(quality) - 100}%，副产品几率 +${qualityByproductBonusPct(quality)}%）`
}
