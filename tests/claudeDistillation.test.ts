import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const claude = readFileSync(resolve(process.cwd(), 'CLAUDE.md'), 'utf8')

describe('CLAUDE.md 沉淀了 LANE M/5 的可复用经验', () => {
  it('标注了 lane 与轮次', () => {
    expect(claude).toContain('2026-11-19 si-m')
    expect(claude).toContain('30 轮')
  })

  it('记录了验证环境的坑：全量测试 5s 超时是假失败、加 testTimeout 复跑即可', () => {
    expect(claude).toContain('--testTimeout')
    expect(claude).toContain('measureMsgGapInput')
    expect(claude).toContain('flake')
  })

  it('记录了新增招式必须同步更新的隐性契约', () => {
    expect(claude).toContain('skillBarSlots')
    expect(claude).toContain('MAX_SKILL_SLOTS')
    expect(claude).toContain('名字取槽位')
    expect(claude).toContain('UNLOCKS')
  })

  it('记录了乘算状态通道与受伤结算顺序', () => {
    expect(claude).toContain('statusMulOf')
    expect(claude).toContain('damageTakenMulOf')
    expect(claude).toContain('absorb')
  })
})
