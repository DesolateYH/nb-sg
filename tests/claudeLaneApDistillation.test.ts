import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const claude = readFileSync(resolve(process.cwd(), 'CLAUDE.md'), 'utf8')

describe('CLAUDE.md 沉淀了 LANE AP/5 的验证基建经验', () => {
  it('标注了 lane 与轮次', () => {
    expect(claude).toContain('LANE AP/5')
    expect(claude).toContain('50 轮')
  })

  it('记录了 spawn flake 的根治：node --import tsx 取代 npx、进程组 kill', () => {
    expect(claude).toContain('--import tsx')
    expect(claude).toContain('进程组')
    expect(claude).toContain('npx')
  })

  it('记录了快速门禁配置与共享 fuzz 基建位置', () => {
    expect(claude).toContain('vitest.fast.config')
    expect(claude).toContain('tests/helpers/')
    expect(claude).toContain('forAll')
  })

  it('记录了评审会话与「先补 RED 再修」的节奏', () => {
    expect(claude).toContain('ses-falsify-si-ap')
    expect(claude).toContain('failure_scenario')
  })
})
