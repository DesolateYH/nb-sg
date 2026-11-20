import { describe, it, expect } from 'vitest'
import {
  advanceWave, canEnterBoss, defeatBoss, failRun, newRun,
} from '../shared/dungeonProgress'
import type { DungeonRun } from '../shared/dungeonProgress'
import { DUNGEON_DEFS } from '../shared/dungeon'

describe('副本进度状态机', () => {
  const r = newRun('xigu_xianguan', 'normal')!

  it('newRun 从第一层第一波开跑；坏 id / 难度给 null', () => {
    expect(r.phase).toBe('running')
    expect(r.layer).toBe(1)
    expect(r.wave).toBe(1)
    expect(newRun('nope' as never, 'normal')).toBeNull()
    expect(newRun('zhulin_miyuan', 'nope' as never)).toBeNull()
  })

  it('波次推进：同层加波，层末进下一层并归零波号', () => {
    const def = DUNGEON_DEFS['xigu_xianguan']
    let s = r
    for (let i = 1; i < def.wavesPerLayer; i++) {
      s = advanceWave(s)
      expect(s.wave).toBe(i + 1)
      expect(s.layer).toBe(1)
    }
    s = advanceWave(s)
    expect(s.layer).toBe(2)
    expect(s.wave).toBe(1)
  })

  it('最后一层最后一波打完进 boss 阶段，不再自动清关', () => {
    let s = r
    const def = DUNGEON_DEFS['xigu_xianguan']
    const steps = def.layers * def.wavesPerLayer
    for (let i = 0; i < steps - 1; i++) s = advanceWave(s)
    expect(s.phase).toBe('running')
    s = advanceWave(s)
    expect(s.phase).toBe('boss')
    expect(canEnterBoss(s)).toBe(true)
  })

  it('defeatBoss 只在 boss 阶段清关；failRun 从活动阶段转 failed', () => {
    const boss = { ...r, phase: 'boss' as const }
    expect(defeatBoss(r).phase).toBe('running')
    expect(defeatBoss(boss).phase).toBe('cleared')
    expect(failRun(r).phase).toBe('failed')
    expect(failRun(boss).phase).toBe('failed')
    expect(failRun(defeatBoss(boss)).phase).toBe('cleared')
  })

  it('纯函数：推进不改动原对象，终局再推进保持不变', () => {
    const before = JSON.stringify(r)
    advanceWave(r)
    expect(JSON.stringify(r)).toBe(before)
    const cleared: DungeonRun = { ...r, phase: 'cleared' }
    expect(advanceWave(cleared)).toBe(cleared)
    expect(advanceWave(failRun(r) as DungeonRun).phase).toBe('failed')
  })

  it('canEnterBoss 在其它阶段恒 false', () => {
    for (const phase of ['idle', 'running', 'cleared', 'failed'] as const) {
      expect(canEnterBoss({ ...r, phase })).toBe(false)
    }
  })

  it('坏 layer/wave 被净化后写回进度，不把畸形值带进结算', () => {
    const badLayer = { ...newRun('xigu_xianguan', 'normal')!, layer: 99, wave: 2 }
    const s = advanceWave(badLayer)
    expect(s.phase).toBe('boss')
    expect(s.layer).toBe(DUNGEON_DEFS['xigu_xianguan'].layers)
    expect(s.wave).toBe(DUNGEON_DEFS['xigu_xianguan'].wavesPerLayer)
    const badWave = { ...newRun('xigu_xianguan', 'normal')!, layer: 2, wave: -5 }
    // -5 先夹到 1 波，再推进到 2 波 —— 不会把 -5 带出去
    expect(advanceWave(badWave).wave).toBe(2)
  })
})
