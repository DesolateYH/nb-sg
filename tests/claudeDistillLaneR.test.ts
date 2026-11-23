import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const claude = readFileSync(resolve(process.cwd(), 'CLAUDE.md'), 'utf8')

describe('CLAUDE.md 沉淀 LANE R/5 经验', () => {
  it('标注 lane 与轮次', () => {
    expect(claude).toContain('LANE R/5')
    expect(claude).toContain('30 轮')
  })

  it('记录了本轮验证环境的坑：并行负载下 spawn 测试超时、静态计数兜底', () => {
    const section = claude.slice(claude.indexOf('LANE R/5'))
    expect(section).toContain('spawn')
    expect(section).toContain('静态')
    expect(section).toContain('ses-falsify-si-r')
  })

  it('记录了世界内容纯派生的分层约定', () => {
    const section = claude.slice(claude.indexOf('LANE R/5'))
    expect(section).toContain('shared')
    expect(section).toContain('client/ui')
    expect(section).toContain('协议')
  })
})
