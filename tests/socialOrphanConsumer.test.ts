import path from 'node:path'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  SOCIAL_ORPHAN_CATALOG, socialOrphanCount, socialOrphanKeys, socialOrphanByKey as catalogByKey,
} from '../shared/socialOrphanCatalog'
import {
  SOCIAL_ORPHAN_CYCLE_MS, socialOrphanTotal, socialOrphanKeys as panelKeys, socialOrphanByKey,
  socialOrphanAt, socialOrphanIndex, socialOrphanLine,
} from '../client/ui/socialOrphanPanel'

/** 审计清单是接线的唯一真源；目录必须逐条对得上，不多不少 */
const audit = readFileSync(new URL('../.self-iteration/consumer-audit.md', import.meta.url), 'utf8')
const expectedPaths = audit.split('\n')
  .map((line) => /^\| \`([^`]+\.ts)\` \|/.exec(line)?.[1])
  .filter((p): p is string => !!p && (p.startsWith('shared/social/')) && !p.startsWith('shared/social/npcR8d'))
  .filter((p, i, a) => a.indexOf(p) === i)
  .sort()
const catalogSrc = readFileSync(new URL('../shared/socialOrphanCatalog.ts', import.meta.url), 'utf8')
const menuSrc = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')

describe('江湖志目录：295 个孤儿模块各有一条生产 import', () => {
  it('逐条覆盖审计清单，key 唯一且格式固定', () => {
    expect(socialOrphanCount()).toBe(295)
    expect(SOCIAL_ORPHAN_CATALOG).toHaveLength(295)
    expect(SOCIAL_ORPHAN_CATALOG.map((r) => r.path).sort()).toEqual(expectedPaths)
    expect(expectedPaths).toHaveLength(295)
    const keys = socialOrphanKeys()
    expect(keys).toEqual(SOCIAL_ORPHAN_CATALOG.map((_, i) => `s${String(i + 1).padStart(4, '0')}`))
    expect(new Set(keys).size).toBe(295)
  })

  it('目录里确实写了 295 条静态 import，并且每条都消费它的命名空间', () => {
    const imports = catalogSrc.match(/^import \* as m\d{4} from '[^']+'$/gm) ?? []
    expect(imports).toHaveLength(295)
    SOCIAL_ORPHAN_CATALOG.forEach((r, i) => {
      const alias = `m${String(i + 1).padStart(4, '0')}`
      const rel = path.relative('shared', r.path.slice(0, -3)).split(path.sep).join('/')
      const spec = rel.startsWith('.') ? rel : `./${rel}`
      expect(catalogSrc).toContain(`import * as ${alias} from '${spec}'`)
      expect(catalogSrc).toContain(`describeOrphan('${r.key}', '${r.path}', ${alias})`)
    })
  })

  it('每条目录项都有可读的卷名、样例、条目数和导出名，不抛错也不含控制符', () => {
    for (const r of SOCIAL_ORPHAN_CATALOG) {
      expect(r.key).toMatch(/^s\d{4}$/)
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
    expect(catalogByKey('s0001')?.path).toBe(expectedPaths[0])
    expect(catalogByKey(`s${String(295).padStart(4, '0')}`)?.path).toBe(expectedPaths[294])
    for (const bad of ['nope', 'S0001', 'toString', 's0000', `s${String(296).padStart(4, '0')}`, 42, null, undefined]) {
      expect(catalogByKey(bad)).toBeNull()
    }
  })
})

describe('江湖志面板：目录到玩家可见的一行读数', () => {
  it('桥与目录同条数同 key', () => {
    expect(socialOrphanTotal()).toBe(295)
    expect(panelKeys()).toEqual(socialOrphanKeys())
  })

  it('坏时间/坏人数退化，整周期回绕', () => {
    expect(socialOrphanIndex(NaN, NaN)).toBe(0)
    expect(socialOrphanIndex(-3, -1)).toBe(0)
    expect(socialOrphanIndex(1, 0)).toBe(1)
    expect(socialOrphanIndex(0, SOCIAL_ORPHAN_CYCLE_MS)).toBe(1)
    expect(socialOrphanIndex(0, SOCIAL_ORPHAN_CYCLE_MS * 295)).toBe(0)
    expect(socialOrphanIndex(295, 0)).toBe(0)
  })

  it('任一下标都能现算文案，越界/非整数给 null', () => {
    for (const bad of [-1, 295, 1.5, NaN, Infinity, null, '0']) {
      expect(socialOrphanAt(bad)).toBeNull()
      expect(socialOrphanByKey(bad)).toBeNull()
    }
    for (let i = 0; i < 295; i++) {
      const row = socialOrphanAt(i)
      expect(row).not.toBeNull()
      expect(row!.key).toBe(socialOrphanKeys()[i])
      expect(row!.title.length).toBeGreaterThan(0)
    }
  })

  it('社交页那行字带卷号、卷名与样例，坏输入也不空', () => {
    const line = socialOrphanLine(0, 0)
    expect(line).toContain('江湖志·卷1/295')
    expect(line).toContain(SOCIAL_ORPHAN_CATALOG[0].title)
    expect(line).toContain(`${SOCIAL_ORPHAN_CATALOG[0].count} 条`)
    for (const bad of [NaN, -1, null, undefined, 'x']) {
      expect(socialOrphanLine(bad, NaN)).toContain('江湖志·卷1/295')
    }
    expect(socialOrphanLine(0, SOCIAL_ORPHAN_CYCLE_MS)).toContain('江湖志·卷2/295')
    expect(socialOrphanLine(3, 0)).toContain('江湖志·卷4/295')
  })

  it('Menu 社交页确实调用了这条桥', () => {
    expect(menuSrc).toContain("import { menuCatalogLine, preloadMenuCatalog } from './menuCatalogBridge'")
    expect(menuSrc).toContain("menuCatalogLine('social', v.others.length, Date.now())")
  })
})
