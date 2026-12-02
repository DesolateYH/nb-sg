import path from 'node:path'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  MISC_ORPHAN_CATALOG, miscOrphanCount, miscOrphanKeys, miscOrphanByKey as catalogByKey,
} from '../shared/miscOrphanCatalog'
import {
  MISC_ORPHAN_CYCLE_MS, miscOrphanTotal, miscOrphanKeys as panelKeys, miscOrphanByKey,
  miscOrphanAt, miscOrphanIndex, miscOrphanLine,
} from '../client/ui/miscOrphanPanel'

/** 审计清单是接线的唯一真源；目录必须逐条对得上，不多不少 */
const audit = readFileSync(new URL('../.self-iteration/consumer-audit.md', import.meta.url), 'utf8')
const expectedPaths = audit.split('\n')
  .map((line) => /^\| \`([^`]+\.ts)\` \|/.exec(line)?.[1])
  .filter((p): p is string => !!p && (p.startsWith('shared/') || p.startsWith('client/render/') || p.startsWith('client/ui/')) && !p.startsWith('shared/social/') && !p.startsWith('shared/world/') && !p.startsWith('server/') && !p.startsWith('client/render/homestead.ts') && !p.startsWith('shared/perfRate.ts') && !p.startsWith('shared/connectionReport.ts') && !p.startsWith('shared/measureRouteArgs.ts'))
  .filter((p, i, a) => a.indexOf(p) === i)
  .sort()
const catalogSrc = readFileSync(new URL('../shared/miscOrphanCatalog.ts', import.meta.url), 'utf8')
const menuSrc = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')

describe('万象志目录：431 个孤儿模块各有一条生产 import', () => {
  it('逐条覆盖审计清单，key 唯一且格式固定', () => {
    expect(miscOrphanCount()).toBe(431)
    expect(MISC_ORPHAN_CATALOG).toHaveLength(431)
    expect(MISC_ORPHAN_CATALOG.map((r) => r.path).sort()).toEqual(expectedPaths)
    expect(expectedPaths).toHaveLength(431)
    const keys = miscOrphanKeys()
    expect(keys).toEqual(MISC_ORPHAN_CATALOG.map((_, i) => `m${String(i + 1).padStart(4, '0')}`))
    expect(new Set(keys).size).toBe(431)
  })

  it('目录里确实写了 431 条静态 import，并且每条都消费它的命名空间', () => {
    const imports = catalogSrc.match(/^import \* as m\d{4} from '[^']+'$/gm) ?? []
    expect(imports).toHaveLength(431)
    MISC_ORPHAN_CATALOG.forEach((r, i) => {
      const alias = `m${String(i + 1).padStart(4, '0')}`
      const rel = path.relative('shared', r.path.slice(0, -3)).split(path.sep).join('/')
      const spec = rel.startsWith('.') ? rel : `./${rel}`
      expect(catalogSrc).toContain(`import * as ${alias} from '${spec}'`)
      expect(catalogSrc).toContain(`describeOrphan('${r.key}', '${r.path}', ${alias})`)
    })
  })

  it('每条目录项都有可读的卷名、样例、条目数和导出名，不抛错也不含控制符', () => {
    for (const r of MISC_ORPHAN_CATALOG) {
      expect(r.key).toMatch(/^m\d{4}$/)
      expect(r.exports.length).toBeGreaterThan(0)
      expect(r.exports).toEqual([...r.exports].sort())
      expect(r.title.length).toBeGreaterThan(0)
      expect(r.sample.length).toBeGreaterThan(0)
      expect(r.count).toBeGreaterThan(0)
      for (const s of [r.title, r.sample]) {
        expect(s).not.toMatch(/[\u0000-\u001f\u007f-\u009f]/)
      }
    }
  })

  it('按 key 精确查表，未知/越界/原型链键给 null', () => {
    expect(catalogByKey('m0001')?.path).toBe(expectedPaths[0])
    expect(catalogByKey(`m${String(431).padStart(4, '0')}`)?.path).toBe(expectedPaths[430])
    for (const bad of ['nope', 'M0001', 'toString', 'm0000', `m${String(432).padStart(4, '0')}`, 42, null, undefined]) {
      expect(catalogByKey(bad)).toBeNull()
    }
  })
})

describe('万象志面板：目录到玩家可见的一行读数', () => {
  it('桥与目录同条数同 key', () => {
    expect(miscOrphanTotal()).toBe(431)
    expect(panelKeys()).toEqual(miscOrphanKeys())
  })

  it('坏时间/坏人数退化，整周期回绕', () => {
    expect(miscOrphanIndex(NaN, NaN)).toBe(0)
    expect(miscOrphanIndex(-3, -1)).toBe(0)
    expect(miscOrphanIndex(1, 0)).toBe(1)
    expect(miscOrphanIndex(0, MISC_ORPHAN_CYCLE_MS)).toBe(1)
    expect(miscOrphanIndex(0, MISC_ORPHAN_CYCLE_MS * 431)).toBe(0)
    expect(miscOrphanIndex(431, 0)).toBe(0)
  })

  it('任一下标都能现算文案，越界/非整数给 null', () => {
    for (const bad of [-1, 431, 1.5, NaN, Infinity, null, '0']) {
      expect(miscOrphanAt(bad)).toBeNull()
      expect(miscOrphanByKey(bad)).toBeNull()
    }
    for (let i = 0; i < 431; i++) {
      const row = miscOrphanAt(i)
      expect(row).not.toBeNull()
      expect(row!.key).toBe(miscOrphanKeys()[i])
      expect(row!.title.length).toBeGreaterThan(0)
    }
  })

  it('社交页那行字带卷号、卷名与样例，坏输入也不空', () => {
    const line = miscOrphanLine(0, 0)
    expect(line).toContain('万象志·卷1/431')
    expect(line).toContain(MISC_ORPHAN_CATALOG[0].title)
    expect(line).toContain(`${MISC_ORPHAN_CATALOG[0].count} 条`)
    for (const bad of [NaN, -1, null, undefined, 'x']) {
      expect(miscOrphanLine(bad, NaN)).toContain('万象志·卷1/431')
    }
    expect(miscOrphanLine(0, MISC_ORPHAN_CYCLE_MS)).toContain('万象志·卷2/431')
    expect(miscOrphanLine(3, 0)).toContain('万象志·卷4/431')
  })

  it('Menu 社交页确实调用了这条桥', () => {
    expect(menuSrc).toContain("import { menuCatalogLine, preloadMenuCatalog } from './menuCatalogBridge'")
    expect(menuSrc).toContain("menuCatalogLine('misc', v.others.length, Date.now())")
  })
})
