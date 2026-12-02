// 从 .self-iteration/consumer-orphans.txt 生成「孤儿模块批次目录 + UI 桥 + 单测」：
// 一行一个静态 import，让每个目标模块在生产代码里有一个汇聚点（消费者入口）。
//
// 用法：
//   node .self-iteration/gen-orphan-catalog.mjs <batch> <keyPrefix> <dirPrefix> \
//        <offset> <limit> <excludePrefix|-> <label>
// 例：
//   node .self-iteration/gen-orphan-catalog.mjs socialOrphan s shared/social/ \
//        0 295 shared/social/npcR8d 江湖志
import fs from 'node:fs'
import path from 'node:path'

const [
  batch, keyPrefix, dirPrefix, offsetArg, limitArg, excludeArg, label,
] = process.argv.slice(2)
if (!batch || !keyPrefix || !dirPrefix || !offsetArg || !limitArg || !label) {
  throw new Error('usage: gen-orphan-catalog.mjs <batch> <keyPrefix> <dirPrefix> <offset> <limit> <excludePrefix|-> <label>')
}
const offset = Number(offsetArg)
const limit = Number(limitArg)
if (!Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(limit) || limit <= 0) {
  throw new Error('offset/limit must be non-negative safe integers (limit > 0)')
}
const prefixes = dirPrefix.split(',')
const excludes = excludeArg === '-' ? [] : excludeArg.split(',')

const root = path.resolve(import.meta.dirname, '..')
const lines = fs.readFileSync(path.join(root, '.self-iteration/consumer-orphans.txt'), 'utf8').split('\n')
const all = lines.map((line) => /^\[X\] (\S+\.ts) \|/.exec(line)?.[1])
  .filter((p) => p && prefixes.some((x) => p.startsWith(x)) && !excludes.some((x) => p.startsWith(x)))
  .sort()
const targets = all.slice(offset, offset + limit)
if (targets.length === 0) throw new Error('target list is empty')
if (targets.length !== limit) throw new Error(`expected ${limit} targets, got ${targets.length}`)

const seen = new Set()
for (const p of targets) {
  if (seen.has(p)) throw new Error(`duplicate target: ${p}`)
  seen.add(p)
  if (!fs.existsSync(path.join(root, p))) throw new Error(`missing target: ${p}`)
  if (targets.length > 9999) throw new Error('batch too large for NNNN keys')
}

const Pascal = batch[0].toUpperCase() + batch.slice(1)
const camel = batch
const snake = batch.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase()
const catalogRel = `shared/${batch}Catalog.ts`
const panelRel = `client/ui/${batch}Panel.ts`
const testRel = `tests/${batch}Consumer.test.ts`
const catalogDir = path.dirname(catalogRel)

const imports = []
const entries = []
targets.forEach((p, i) => {
  const alias = `m${String(i + 1).padStart(4, '0')}`
  const rel = path.relative(catalogDir, p.replace(/\.ts$/, '')).split(path.sep).join('/')
  imports.push(`import * as ${alias} from '${rel.startsWith('.') ? rel : `./${rel}`}'`)
  entries.push(
    `  describeOrphan('${keyPrefix}${String(i + 1).padStart(4, '0')}', '${p}', ${alias}),`,
  )
})

const catalog = `/**
 * ${label}目录（第 ${offset + 1}—${offset + targets.length} 条）—— 由
 * .self-iteration/gen-orphan-catalog.mjs 从 .self-iteration/consumer-orphans.txt 生成，请勿手改。
 *
 * 这批 ${targets.length} 个模块原本各写各的、没有任何生产消费者。本文件把它们
 * 全部静态汇聚成一张表，供 client/ui/${batch}Panel.ts 现算玩家可见文案；
 * 一条静态 import 就是一个模块的生产消费者入口。
 *
 * ⚠ 展示文案全部从模块自身的静态表派生或 demo 自创，不进协议、不进存档。
 */
import {
  describeOrphan, orphanByKey, type OrphanEntry,
} from './orphanContentDescribe'
export type { OrphanEntry } from './orphanContentDescribe'

${imports.join('\n')}

/** 按审计清单顺序排列，索引即条目序号 - 1 */
export const ${snake}_CATALOG: readonly OrphanEntry[] = Object.freeze([
${entries.join('\n')}
])

/** 目录条数（也就是本批模块数） */
export function ${camel}Count(): number { return ${snake}_CATALOG.length }

/** 全部 key，按目录顺序 */
export function ${camel}Keys(): string[] { return ${snake}_CATALOG.map((r) => r.key) }

/** 按 key 精确查表（未知/原型链键给 null） */
export function ${camel}ByKey(key: unknown): OrphanEntry | null {
  return orphanByKey(${snake}_CATALOG, key, '${keyPrefix}')
}
`

const panel = `/**
 * ${label}面板（纯数据）—— 给 Menu 社交页/角色页供一行玩家可见读数。
 *
 * ${targets.length} 个 ${dirPrefix} 孤儿模块原本只有各自的单测，没有生产消费者；
 * ${batch}Catalog.ts 把它们静态汇聚成目录，这里再把目录变成「第几卷 · 卷名 · 样例」。
 * 只吃 (人数, 时间)，两端同算、不进协议存档。
 *
 * ⚠ 轮换周期与文案格式 demo 自创，官方无此数据。
 */
import {
  ${snake}_CATALOG, ${camel}ByKey as ${camel}CatalogByKey, type OrphanEntry,
} from '../../shared/${batch}Catalog'

/** 每 8 秒翻一卷 */
export const ${snake}_CYCLE_MS = 8000

export interface ${Pascal}Row {
  key: string
  title: string
  sample: string
  count: number
}

/** 目录条数（也就是本批模块数） */
export function ${camel}Total(): number { return ${snake}_CATALOG.length }

/** 全部 key，按目录顺序 */
export function ${camel}Keys(): string[] { return ${snake}_CATALOG.map((r) => r.key) }

function toRow(r: OrphanEntry | null): ${Pascal}Row | null {
  if (!r) return null
  return { key: r.key, title: r.title, sample: r.sample, count: r.count }
}

/** 按 key 精确查卷（未知/原型链键给 null） */
export function ${camel}ByKey(key: unknown): ${Pascal}Row | null {
  return toRow(${camel}CatalogByKey(key))
}

/** 按目录下标查卷，越界/非整数给 null */
export function ${camel}At(index: unknown): ${Pascal}Row | null {
  if (!Number.isSafeInteger(index) || (index as number) < 0 || (index as number) >= ${snake}_CATALOG.length) return null
  return toRow(${snake}_CATALOG[index as number])
}

/**
 * 卷号下标：在场人数 + 时间推进，整周期回绕。
 * 坏人数当 0、坏时间当 0，保证任何输入都能落到合法下标。
 */
export function ${camel}Index(people: unknown, nowMs: number): number {
  const n = ${snake}_CATALOG.length
  const count = Number.isSafeInteger(people) && (people as number) > 0 ? (people as number) : 0
  const tick = Number.isFinite(nowMs) && nowMs >= 0 ? Math.floor(nowMs / ${snake}_CYCLE_MS) : 0
  return (count % n + tick % n) % n
}

/** 社交页那行字。坏输入退化到第一卷；玩家可控内容由 Menu 用 esc 再转义 */
export function ${camel}Line(people: unknown, nowMs: number): string {
  const i = ${camel}Index(people, nowMs)
  const r = ${camel}At(i)
  if (!r) return ''
  return \`${label}·卷\${i + 1}/\${${camel}Total()} \${r.title}：\${r.sample}（\${r.count} 条）\`
}
`

const filterExpr = `(${prefixes.map((x) => `p.startsWith('${x}')`).join(' || ')})`
  + (excludes.length ? ` && ${excludes.map((x) => `!p.startsWith('${x}')`).join(' && ')}` : '')
const test = `import path from 'node:path'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  ${snake}_CATALOG, ${camel}Count, ${camel}Keys, ${camel}ByKey as catalogByKey,
} from '../shared/${batch}Catalog'
import {
  ${snake}_CYCLE_MS, ${camel}Total, ${camel}Keys as panelKeys, ${camel}ByKey,
  ${camel}At, ${camel}Index, ${camel}Line,
} from '../client/ui/${batch}Panel'

/** 审计清单是接线的唯一真源；目录必须逐条对得上，不多不少 */
const audit = readFileSync(new URL('../.self-iteration/consumer-audit.md', import.meta.url), 'utf8')
const expectedPaths = audit.split('\\n')
  .map((line) => /^\\| \\\`([^\`]+\\.ts)\\\` \\|/.exec(line)?.[1])
  .filter((p): p is string => !!p && ${filterExpr})
  .filter((p, i, a) => a.indexOf(p) === i)
  .sort()
const catalogSrc = readFileSync(new URL('../shared/${batch}Catalog.ts', import.meta.url), 'utf8')
const menuSrc = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')

describe('${label}目录：${targets.length} 个孤儿模块各有一条生产 import', () => {
  it('逐条覆盖审计清单，key 唯一且格式固定', () => {
    expect(${camel}Count()).toBe(${targets.length})
    expect(${snake}_CATALOG).toHaveLength(${targets.length})
    expect(${snake}_CATALOG.map((r) => r.path).sort()).toEqual(expectedPaths)
    expect(expectedPaths).toHaveLength(${targets.length})
    const keys = ${camel}Keys()
    expect(keys).toEqual(${snake}_CATALOG.map((_, i) => \`${keyPrefix}\${String(i + 1).padStart(4, '0')}\`))
    expect(new Set(keys).size).toBe(${targets.length})
  })

  it('目录里确实写了 ${targets.length} 条静态 import，并且每条都消费它的命名空间', () => {
    const imports = catalogSrc.match(/^import \\* as m\\d{4} from '[^']+'$/gm) ?? []
    expect(imports).toHaveLength(${targets.length})
    ${snake}_CATALOG.forEach((r, i) => {
      const alias = \`m\${String(i + 1).padStart(4, '0')}\`
      const rel = path.relative('shared', r.path.slice(0, -3)).split(path.sep).join('/')
      const spec = rel.startsWith('.') ? rel : \`./\${rel}\`
      expect(catalogSrc).toContain(\`import * as \${alias} from '\${spec}'\`)
      expect(catalogSrc).toContain(\`describeOrphan('\${r.key}', '\${r.path}', \${alias})\`)
    })
  })

  it('每条目录项都有可读的卷名、样例、条目数和导出名，不抛错也不含控制符', () => {
    for (const r of ${snake}_CATALOG) {
      expect(r.key).toMatch(/^${keyPrefix}\\d{4}$/)
      expect(r.exports.length).toBeGreaterThan(0)
      expect(r.exports).toEqual([...r.exports].sort())
      expect(r.title.length).toBeGreaterThan(0)
      expect(r.sample.length).toBeGreaterThan(0)
      expect(r.count).toBeGreaterThan(0)
      for (const s of [r.title, r.sample]) {
        expect(s).not.toMatch(/[\\u0000-\\u001f\\u007f-\\u009f]/)
      }
    }
  })

  it('按 key 精确查表，未知/越界/原型链键给 null', () => {
    expect(catalogByKey('${keyPrefix}0001')?.path).toBe(expectedPaths[0])
    expect(catalogByKey(\`${keyPrefix}\${String(${targets.length}).padStart(4, '0')}\`)?.path).toBe(expectedPaths[${targets.length - 1}])
    for (const bad of ['nope', '${keyPrefix.toUpperCase()}0001', 'toString', '${keyPrefix}0000', \`${keyPrefix}\${String(${targets.length + 1}).padStart(4, '0')}\`, 42, null, undefined]) {
      expect(catalogByKey(bad)).toBeNull()
    }
  })
})

describe('${label}面板：目录到玩家可见的一行读数', () => {
  it('桥与目录同条数同 key', () => {
    expect(${camel}Total()).toBe(${targets.length})
    expect(panelKeys()).toEqual(${camel}Keys())
  })

  it('坏时间/坏人数退化，整周期回绕', () => {
    expect(${camel}Index(NaN, NaN)).toBe(0)
    expect(${camel}Index(-3, -1)).toBe(0)
    expect(${camel}Index(1, 0)).toBe(1)
    expect(${camel}Index(0, ${snake}_CYCLE_MS)).toBe(1)
    expect(${camel}Index(0, ${snake}_CYCLE_MS * ${targets.length})).toBe(0)
    expect(${camel}Index(${targets.length}, 0)).toBe(0)
  })

  it('任一下标都能现算文案，越界/非整数给 null', () => {
    for (const bad of [-1, ${targets.length}, 1.5, NaN, Infinity, null, '0']) {
      expect(${camel}At(bad)).toBeNull()
      expect(${camel}ByKey(bad)).toBeNull()
    }
    for (let i = 0; i < ${targets.length}; i++) {
      const row = ${camel}At(i)
      expect(row).not.toBeNull()
      expect(row!.key).toBe(${camel}Keys()[i])
      expect(row!.title.length).toBeGreaterThan(0)
    }
  })

  it('社交页那行字带卷号、卷名与样例，坏输入也不空', () => {
    const line = ${camel}Line(0, 0)
    expect(line).toContain('${label}·卷1/${targets.length}')
    expect(line).toContain(${snake}_CATALOG[0].title)
    expect(line).toContain(\`\${${snake}_CATALOG[0].count} 条\`)
    for (const bad of [NaN, -1, null, undefined, 'x']) {
      expect(${camel}Line(bad, NaN)).toContain('${label}·卷1/${targets.length}')
    }
    expect(${camel}Line(0, ${snake}_CYCLE_MS)).toContain('${label}·卷2/${targets.length}')
    expect(${camel}Line(3, 0)).toContain('${label}·卷4/${targets.length}')
  })

  it('Menu 社交页确实调用了这条桥', () => {
    expect(menuSrc).toContain("import { ${camel}Line } from './${batch}Panel'")
    expect(menuSrc).toContain('${camel}Line(v.others.length, Date.now())')
  })
})
`

fs.writeFileSync(path.join(root, catalogRel), catalog)
fs.writeFileSync(path.join(root, panelRel), panel)
fs.writeFileSync(path.join(root, testRel), test)
console.log(`generated ${catalogRel} + ${panelRel} + ${testRel}: ${targets.length} modules (offset ${offset})`)
