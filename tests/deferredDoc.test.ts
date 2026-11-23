import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(process.cwd())
const deferred = readFileSync(resolve(root, 'DEFERRED.md'), 'utf8')

describe('留给人工的延后项文档', () => {
  it('明确列出本轮没碰的 tier 4 玩法系统', () => {
    expect(deferred).toContain('命中')
    expect(deferred).toContain('回避')
    expect(deferred).toContain('召唤')
    expect(deferred).toContain('凝神静心')
    expect(deferred).toContain('颤栗')
    expect(deferred).toContain('轻灵')
    expect(deferred).toContain('无视防御')
  })

  it('标注了自我迭代 lane M/5 与轮次，便于人工接手', () => {
    expect(deferred).toContain('LANE M/5')
    expect(deferred).toContain('30 轮')
  })

  it('每项都说明「为什么不做」和「有权限后会怎么做」', () => {
    const section = deferred.slice(deferred.indexOf('## LANE M/5'))
    expect(section).toContain('原因')
    expect(section).toContain('后续')
  })
})
