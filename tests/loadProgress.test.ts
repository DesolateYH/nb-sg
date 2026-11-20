import { describe, it, expect } from 'vitest'
/**
 * 入场加载进度条的纯数据状态机。里程碑百分比与文案是 demo 自创的加载体验
 * 参数，非官方数值；它们只决定「玩家这一刻看到什么」，不进协议、不进存档。
 */
import {
  loadView, advanceView, clampPercent, type LoadStage,
} from '../client/ui/loadProgress'

describe('loadView', () => {
  it('把每个里程碑映射到阶段文案、百分比与完成标记', () => {
    const cases: Array<[LoadStage, number, string, boolean]> = [
      ['idle', 0, '', false],
      ['submitting', 6, '正在唤醒客栈…', false],
      ['booting', 22, '正在铺开巴郡东郊…', false],
      ['baking', 55, '正在描绘山川屋舍…', false],
      ['sceneReady', 82, '正在点亮人物与灯火…', false],
      ['worldReady', 100, '一切就绪', true],
    ]
    for (const [stage, percent, label, done] of cases) {
      const v = loadView(stage)
      expect(v.percent, `percent of ${stage}`).toBe(percent)
      expect(v.label, `label of ${stage}`).toBe(label)
      expect(v.done, `done of ${stage}`).toBe(done)
    }
  })

  it('百分比沿里程碑严格递增', () => {
    const order: LoadStage[] = ['idle', 'submitting', 'booting', 'baking', 'sceneReady', 'worldReady']
    for (let i = 1; i < order.length; i++) {
      expect(loadView(order[i]).percent).toBeGreaterThan(loadView(order[i - 1]).percent)
    }
  })

  it('只有 worldReady 标记完成，其余阶段仍在加载', () => {
    const loading: LoadStage[] = ['idle', 'submitting', 'booting', 'baking', 'sceneReady']
    for (const s of loading) expect(loadView(s).done).toBe(false)
    expect(loadView('worldReady').done).toBe(true)
  })

  it('返回副本：调用方改不动模块内的里程碑表', () => {
    const a = loadView('baking')
    a.percent = 999
    a.label = '被改坏了'
    const b = loadView('baking')
    expect(b.percent).toBe(55)
    expect(b.label).toBe('正在描绘山川屋舍…')
  })
})

describe('advanceView', () => {
  it('推进到更靠后的里程碑时更新进度与文案', () => {
    const next = advanceView(loadView('booting'), 'baking')
    expect(next.percent).toBe(55)
    expect(next.label).toBe('正在描绘山川屋舍…')
  })

  it('乱序到达的更早事件不许把进度往回拉', () => {
    const ready = loadView('sceneReady')
    const late = advanceView(ready, 'submitting')
    expect(late.percent).toBe(ready.percent)
    expect(late.label).toBe(ready.label)
    expect(late.done).toBe(false)
  })

  it('重复事件是幂等的，进度不跳变', () => {
    const a = loadView('baking')
    const b = advanceView(a, 'baking')
    expect(b).toEqual(a)
    expect(advanceView(b, 'baking')).toEqual(a)
  })

  it('一旦 done 就不再被任何后续事件撤销', () => {
    const done = loadView('worldReady')
    expect(advanceView(done, 'worldReady').done).toBe(true)
    expect(advanceView(done, 'baking').done).toBe(true)
    expect(advanceView(done, 'idle').percent).toBe(100)
  })

  it('从 idle 一路推进到 worldReady，终点恰好是 100% 且 done', () => {
    const order: LoadStage[] = ['submitting', 'booting', 'baking', 'sceneReady', 'worldReady']
    let v = loadView('idle')
    const seen: number[] = [v.percent]
    for (const s of order) { v = advanceView(v, s); seen.push(v.percent) }
    expect(seen).toEqual([0, 6, 22, 55, 82, 100])
    expect(v.done).toBe(true)
  })
})

describe('clampPercent', () => {
  it('把越界与非有限值夹成合法百分比', () => {
    expect(clampPercent(-5)).toBe(0)
    expect(clampPercent(0)).toBe(0)
    expect(clampPercent(37)).toBe(37)
    expect(clampPercent(100)).toBe(100)
    expect(clampPercent(250)).toBe(100)
    for (const bad of [NaN, Infinity, -Infinity]) expect(clampPercent(bad)).toBe(0)
  })
})
