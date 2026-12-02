import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  WORLD_CONTENT, worldModuleCount, worldModuleKeys, worldModuleByKey,
} from '../shared/world/worldContentCatalog'
import {
  ALMANAC_CYCLE_MS, almanacTotal, almanacKeys, almanacByKey, almanacAt,
  almanacIndex, worldAlmanacLine,
} from '../client/ui/worldAlmanac'

/** 审计清单是接线的唯一真源；目录必须逐条对得上，不多不少 */
const audit = readFileSync(new URL('../.self-iteration/consumer-audit.md', import.meta.url), 'utf8')
const expectedPaths = audit.split('\n')
  .map((line) => /^\| `([^`]+\.ts)` \|/.exec(line)?.[1])
  .filter((p): p is string => !!p && p.startsWith('shared/world/'))
  .sort()
const catalogSrc = readFileSync(new URL('../shared/world/worldContentCatalog.ts', import.meta.url), 'utf8')
const menuSrc = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')

describe('世界内容总目录：552 个孤儿模块各有一条生产 import', () => {
  it('逐条覆盖审计报告里的 shared/world/ 清单，key 唯一且格式固定', () => {
    expect(worldModuleCount()).toBe(552)
    expect(WORLD_CONTENT).toHaveLength(552)
    expect(WORLD_CONTENT.map((r) => r.path).sort()).toEqual(expectedPaths)
    expect(expectedPaths).toHaveLength(552)
    const keys = worldModuleKeys()
    expect(keys).toEqual(WORLD_CONTENT.map((_, i) => `w${String(i + 1).padStart(4, '0')}`))
    expect(new Set(keys).size).toBe(552)
  })

  it('目录里确实写了 552 条静态 import，并且每条都消费它的命名空间', () => {
    const imports = catalogSrc.match(/^import \* as m\d{4} from '[^']+'$/gm) ?? []
    expect(imports).toHaveLength(552)
    WORLD_CONTENT.forEach((r, i) => {
      const alias = `m${String(i + 1).padStart(4, '0')}`
      expect(catalogSrc).toContain(`import * as ${alias} from './${r.path.slice('shared/world/'.length, -'.ts'.length)}'`)
      expect(catalogSrc).toContain(`describeModule('${r.key}', '${r.path}', ${alias})`)
    })
    // 5 个文件名以空格开头的 wuxia 模块也必须接进来（最容易漏）
    for (const name of ['volcanoCaption', 'volcanoCompass', 'volcanoCycle', 'volcanoIndex', 'volcanoTier']) {
      expect(expectedPaths).toContain(`shared/world/wuxia/ ${name}.ts`)
      expect(catalogSrc).toContain(`from './wuxia/ ${name}'`)
    }
  })

  it('每条目录项都有可读的卷名、样例、条目数和导出名，不抛错也不含控制符', () => {
    for (const r of WORLD_CONTENT) {
      expect(r.key).toMatch(/^w\d{4}$/)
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
    expect(worldModuleByKey('w0001')?.path).toBe(expectedPaths[0])
    expect(worldModuleByKey('w0552')?.path).toBe(expectedPaths[551])
    for (const bad of ['nope', 'W0001', 'toString', 'w0000', 'w0553', 42, null, undefined]) {
      expect(worldModuleByKey(bad)).toBeNull()
    }
  })
})

describe('九域志：目录到玩家可见的一行读数', () => {
  it('桥与目录同条数同 key', () => {
    expect(almanacTotal()).toBe(552)
    expect(almanacKeys()).toEqual(worldModuleKeys())
  })

  it('坏时间/坏踏勘数退化，整周期回绕', () => {
    expect(almanacIndex(NaN, NaN)).toBe(0)
    expect(almanacIndex(-3, -1)).toBe(0)
    expect(almanacIndex(1, 0)).toBe(1)
    expect(almanacIndex(0, ALMANAC_CYCLE_MS)).toBe(1)
    expect(almanacIndex(0, ALMANAC_CYCLE_MS * 552)).toBe(0)
    expect(almanacIndex(552, 0)).toBe(0)
    expect(almanacIndex(551, ALMANAC_CYCLE_MS * 551)).toBe(550)
  })

  it('任一下标都能现算文案，越界/非整数给 null', () => {
    for (const bad of [-1, 552, 1.5, NaN, Infinity, null, '0']) {
      expect(almanacAt(bad)).toBeNull()
      expect(almanacByKey(bad)).toBeNull()
    }
    for (let i = 0; i < 552; i++) {
      const row = almanacAt(i)
      expect(row).not.toBeNull()
      expect(row!.key).toBe(worldModuleKeys()[i])
      expect(row!.title.length).toBeGreaterThan(0)
    }
  })

  it('驿站页那行字带卷号、卷名与样例，坏输入也不空', () => {
    const line = worldAlmanacLine(0, 0)
    expect(line).toContain('九域志·卷1/552')
    expect(line).toContain(WORLD_CONTENT[0].title)
    expect(line).toContain(`${WORLD_CONTENT[0].count} 条`)
    for (const bad of [NaN, -1, null, undefined, 'x']) {
      expect(worldAlmanacLine(bad, NaN)).toContain('九域志·卷1/552')
    }
    expect(worldAlmanacLine(0, ALMANAC_CYCLE_MS)).toContain('九域志·卷2/552')
    expect(worldAlmanacLine(3, 0)).toContain('九域志·卷4/552')
  })

  it('Menu 驿站页确实调用了这条桥', () => {
    expect(menuSrc).toContain("import { menuCatalogLine, preloadMenuCatalog } from './menuCatalogBridge'")
    expect(menuSrc).toContain("menuCatalogLine('world', v.visited.length, Date.now())")
  })
})
