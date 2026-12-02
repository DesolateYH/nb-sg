// 从审计报告里的 shared/world/ 孤儿清单生成「世界内容总目录」：
// 一行一个静态 import，让每个孤儿模块在生产代码里有一个汇聚点（消费者入口）。
// 用法：node .self-iteration/gen-world-catalog.mjs
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const audit = fs.readFileSync(path.join(root, '.self-iteration/consumer-audit.md'), 'utf8')
const targets = audit.split('\n')
  .map((line) => /^\| `([^`]+\.ts)` \|/.exec(line)?.[1])
  // 审计清单里有 5 个文件名以空格开头（shared/world/wuxia/ volcanoCaption.ts 等），照原样保留
  .filter((p) => p && p.startsWith('shared/world/'))
  .sort()

if (targets.length === 0) throw new Error('audit list is empty')
const seen = new Set()
for (const p of targets) {
  if (seen.has(p)) throw new Error(`duplicate target: ${p}`)
  seen.add(p)
  if (!fs.existsSync(path.join(root, p))) throw new Error(`missing target: ${p}`)
}

const imports = []
const entries = []
targets.forEach((p, i) => {
  const alias = `m${String(i + 1).padStart(4, '0')}`
  const rel = p.slice('shared/world/'.length, -'.ts'.length)
  // 保留审计清单里的真实文件名（有 5 个文件名以空格开头，照原样引用）
  imports.push(`import * as ${alias} from './${rel}'`)
  entries.push(
    `  describeModule('w${String(i + 1).padStart(4, '0')}', '${p}', ${alias}),`,
  )
})

const body = `/**
 * 世界内容总目录 —— 由 .self-iteration/gen-world-catalog.mjs 从
 * .self-iteration/consumer-audit.md 的 shared/world/ 孤儿清单生成，请勿手改。
 *
 * 这批 ${targets.length} 个模块原本各写各的、没有任何生产消费者。本文件把它们
 * 全部静态汇聚成一张表，供 client/ui/worldAlmanac.ts 现算世界地图/驿站页文案；
 * 一条静态 import 就是一个模块的生产消费者入口。
 *
 * ⚠ 展示文案全部从模块自身的静态表派生或 demo 自创，不进协议、不进存档。
 */
import { describeModule, type WorldContentEntry } from './worldContentDescribe'
export type { WorldContentEntry } from './worldContentDescribe'

${imports.join('\n')}

/** 按审计清单顺序排列，索引即条目序号 - 1 */
export const WORLD_CONTENT: readonly WorldContentEntry[] = Object.freeze([
${entries.join('\n')}
])

/** 目录条数（也就是本批世界内容模块数） */
export function worldModuleCount(): number { return WORLD_CONTENT.length }

/** 全部 key，按目录顺序 */
export function worldModuleKeys(): string[] { return WORLD_CONTENT.map((r) => r.key) }

/** 按 key 精确查表（未知给 null） */
export function worldModuleByKey(key: unknown): WorldContentEntry | null {
  if (typeof key !== 'string' || !/^w\\d{4}$/.test(key)) return null
  const i = Number.parseInt(key.slice(1), 10)
  const row = WORLD_CONTENT[i - 1]
  return row && row.key === key ? row : null
}
`

const out = path.join(root, 'shared/world/worldContentCatalog.ts')
fs.writeFileSync(out, body)
console.log(`generated ${out}: ${targets.length} world modules`)
