// 由 r8-defs.tsv 生成「全部 NPC 读数」总目录：一行一个静态 import，
// 让每个 npcR8d* 模块在生产代码里有且只有一个汇聚点（消费者入口）。
// 用法：node .self-iteration/gen-readout-catalog.mjs
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const defs = fs.readFileSync(path.join(root, '.self-iteration/r8-defs.tsv'), 'utf8')
  .split('\n').filter(Boolean).map((line) => line.split('|'))

const imports = []
const entries = []
const seen = new Set()
for (const [Name, Cn, Fn, FU, Pred] of defs) {
  if (seen.has(Name)) throw new Error(`duplicate def: ${Name}`)
  seen.add(Name)
  const alias = `m${Name.toLowerCase()}`
  imports.push(`import * as ${alias} from './npc${Name}'`)
  entries.push(
    `  { key: '${Fn}', cn: '${Cn}', table: ${alias}.${FU}, ` +
    `of: ${alias}.${Fn}Of, line: ${alias}.${Fn}Line, ` +
    `level: ${alias}.${Fn}Level, is: ${alias}.${Pred}, ids: ${alias}.${Fn}Ids },`,
  )
}

const body = `/**
 * NPC 江湖读数总目录 —— 由 .self-iteration/gen-readout-catalog.mjs 从
 * r8-defs.tsv 生成，请勿手改。
 *
 * 这批读数原本只是相互独立的纯数据模块，没有任何生产消费者。本文件把
 * 它们全部静态汇聚成一张表，供 client/ui/npcReadoutPanel.ts 现算 HUD 文案；
 * 一条静态 import 就是一个模块的生产消费者入口。
 *
 * ⚠ 文案与程度 demo 自创，不进协议存档。
 */

export interface NpcReadoutRow {
  text: string
  level: number
}

export interface NpcReadout {
  key: string
  cn: string
  table: Record<string, NpcReadoutRow>
  of(id: unknown): NpcReadoutRow | null
  line(id: unknown): string
  level(id: unknown): number
  is(id: unknown): boolean
  ids(): string[]
}

${imports.join('\n')}

/** 按菜谱顺序排列，索引即轮次号 - 1 */
export const NPC_READOUTS: readonly NpcReadout[] = [
${entries.join('\n')}
]

/** 按 key 精确查表（未知给 null） */
export function readoutByKey(key: unknown): NpcReadout | null {
  if (typeof key !== 'string') return null
  const i = Number.parseInt(key.slice(3), 10)
  if (!Number.isSafeInteger(i) || i < 1 || i > NPC_READOUTS.length) return null
  const row = NPC_READOUTS[i - 1]
  return row && row.key === key ? row : null
}
`

const out = path.join(root, 'shared/social/npcReadoutCatalog.ts')
fs.writeFileSync(out, body)
console.log(`generated ${out}: ${defs.length} readouts`)
