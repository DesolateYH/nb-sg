/**
 * NPC 季节招呼 —— 四季里见面第一句怎么说，纯数据。
 *
 * ⚠ 招呼文案 demo 自创。不进协议存档。
 */
import { SEASONS } from '../behavior/seasonMigration'
import { NPC_PROFILES } from './npcIdentity'

const SEASON_IDS = new Set<string>(SEASONS.map((s) => s.id))

export const GREETINGS: Record<string, Record<string, string>> = {
  huolang: {
    spring: '开春了，新的货快到。', summer: '天热，进来歇歇。',
    autumn: '秋凉，可以多备点药。', winter: '天冷，风口别站太久。',
  },
  tiejiang: {
    spring: '春风一吹，炉火正好。', summer: '暑气重，汗流得凶。',
    autumn: '秋高气爽，打铁正当时。', winter: '炉子得烧旺些。',
  },
  xuanshangpai: {
    spring: '春风把告示吹开了。', summer: '夏天日长，多贴几张。',
    autumn: '秋风起，碑上的字看得清。', winter: '雪盖了告示，我念给你听。',
  },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown, season: unknown): string => {
  if (!isNpc(id) || typeof season !== 'string' || !SEASON_IDS.has(season)) return ''
  const table = GREETINGS[id]
  return table && Object.prototype.hasOwnProperty.call(table, season) ? table[season] : ''
}

/** 某季招呼，未知给空串 */
export function seasonGreeting(id: unknown, season: unknown): string {
  return find(id, season)
}

/** 该 NPC 覆盖的季节 */
export function greetingSeasons(id: unknown): string[] {
  if (!isNpc(id) || !GREETINGS[id]) return []
  return SEASONS.map((s) => s.id).filter((s) => Object.prototype.hasOwnProperty.call(GREETINGS[id], s))
}

/** 交谈多时更亲切 */
export function greetingFor(id: unknown, season: unknown, talks: number): string {
  const base = find(id, season)
  if (!base) return ''
  const t = Number.isFinite(talks) && talks >= 0 && Number.isInteger(talks) ? talks : 0
  return t >= 10 ? `${base} 你来了，正好。` : base
}

/** 一行可读，未知给空串 */
export function seasonGreetingLine(id: unknown, season: unknown): string {
  const text = find(id, season)
  return text ? `${id}：${text}` : ''
}
