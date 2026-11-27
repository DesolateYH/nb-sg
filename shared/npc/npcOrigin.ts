/**
 * NPC 籍贯分布 —— 把身份档案里的籍贯聚成名录，便于「哪里人」的查询与统计。
 *
 * 籍贯从 NPC_PROFILES 现取，不另抄一份；改档案时自动跟着变。纯数据、
 * 不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from './npcIdentity'

/** 去重后的籍贯名录，按档案首次出现顺序 */
export const ORIGINS: readonly string[] = [
  ...new Set(NPC_PROFILES.map((p) => p.origin)),
]

const ORIGIN_SET = new Set<string>(ORIGINS)

const isOrigin = (v: unknown): v is string =>
  typeof v === 'string' && ORIGIN_SET.has(v)

const idsOf = (origin: string): string[] =>
  NPC_PROFILES.filter((p) => p.origin === origin).map((p) => p.id)

/** 某籍贯下的 NPC id 数组（副本）。npcsFrom 的别名，供不同读法使用 */
export function npcsFrom(origin: unknown): string[] {
  if (!isOrigin(origin)) return []
  return idsOf(origin)
}

export function originNpcIds(origin: unknown): string[] {
  return npcsFrom(origin)
}

/** 籍贯是否真实存在 */
export { isOrigin }

/** 该籍贯的 NPC 数 */
export function originCount(origin: unknown): number {
  return npcsFrom(origin).length
}

/** 一行可读：「籍贯：N 人（ids）」，未知给空串 */
export function originLine(origin: unknown): string {
  if (!isOrigin(origin)) return ''
  const ids = idsOf(origin)
  return `${origin}：${ids.length} 人（${ids.join('、')}）`
}
