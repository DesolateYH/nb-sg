import { describe, it, expect } from 'vitest'
/**
 * 入场加载进度条的纯数据状态机。里程碑百分比与文案是 demo 自创的加载体验
 * 参数，非官方数值；它们只决定「玩家这一刻看到什么」，不进协议、不进存档。
 */
import {
  loadView, advanceView, clampPercent, shouldHide, percentLabel, maskDecision,
  canDeclareWorldReady, shouldEmitWorldReady, maskA11y, loadHint, SLOW_LOAD_MS,
  type LoadStage,
} from '../client/ui/loadProgress'

describe('loadView', () => {
  it('把每个里程碑映射到阶段文案、百分比与完成标记', () => {
    const cases: Array<[LoadStage, number, string, boolean]> = [
      ['idle', 0, '', false],
      ['submitting', 6, '正在唤醒客栈…', false],
      ['booting', 22, '正在铺开巴郡东郊…', false],
      ['baking', 55, '正在描绘山川屋舍…', false],
      ['sceneReady', 82, '正在点亮人物与灯火…', false],
      ['connecting', 88, '正在连入巴郡…', false],
      ['worldReady', 100, '一切就绪', true],
    ]
    for (const [stage, percent, label, done] of cases) {
      const v = loadView(stage)
      expect(v.percent, `percent of ${stage}`).toBe(percent)
      expect(v.label, `label of ${stage}`).toBe(label)
      expect(v.done, `done of ${stage}`).toBe(done)
    }
  })

  it('连接等待是真实阶段：卡在就绪之前，绝不提前报完成', () => {
    const c = loadView('connecting')
    expect(c.done).toBe(false)
    expect(shouldHide(c)).toBe(false)
    expect(c.percent).toBeGreaterThan(loadView('sceneReady').percent)
    expect(c.percent).toBeLessThan(loadView('worldReady').percent)
  })

  it('百分比沿里程碑严格递增', () => {
    const order: LoadStage[] = ['idle', 'submitting', 'booting', 'baking', 'sceneReady', 'connecting', 'worldReady']
    for (let i = 1; i < order.length; i++) {
      expect(loadView(order[i]).percent).toBeGreaterThan(loadView(order[i - 1]).percent)
    }
  })

  it('只有 worldReady 标记完成，其余阶段仍在加载', () => {
    const loading: LoadStage[] = ['idle', 'submitting', 'booting', 'baking', 'sceneReady', 'connecting']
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

  it('当前百分比被写坏时也不会永久卡住进度', () => {
    const corrupted = { percent: 250, label: 'x', done: false }
    expect(advanceView(corrupted, 'worldReady').done).toBe(true)
    const nanView = { percent: NaN, label: 'x', done: false }
    expect(advanceView(nanView, 'submitting').percent).toBe(6)
    const negative = { percent: -40, label: 'x', done: false }
    expect(advanceView(negative, 'baking').percent).toBe(55)
  })

  it('一旦 done 就不再被任何后续事件撤销', () => {
    const done = loadView('worldReady')
    expect(advanceView(done, 'worldReady').done).toBe(true)
    expect(advanceView(done, 'baking').done).toBe(true)
    expect(advanceView(done, 'idle').percent).toBe(100)
  })

  it('从 idle 一路推进到 worldReady，终点恰好是 100% 且 done', () => {
    const order: LoadStage[] = ['submitting', 'booting', 'baking', 'sceneReady', 'connecting', 'worldReady']
    let v = loadView('idle')
    const seen: number[] = [v.percent]
    for (const s of order) { v = advanceView(v, s); seen.push(v.percent) }
    expect(seen).toEqual([0, 6, 22, 55, 82, 88, 100])
    expect(v.done).toBe(true)
  })
})

describe('loadHint', () => {
  it('未到慢加载阈值时原样用阶段文案', () => {
    expect(loadHint(0, loadView('baking'))).toBe('正在描绘山川屋舍…')
    expect(loadHint(SLOW_LOAD_MS - 1, loadView('connecting'))).toBe('正在连入巴郡…')
  })

  it('超时后追加安抚文案，但仍不报完成', () => {
    const slow = loadHint(SLOW_LOAD_MS, loadView('baking'))
    expect(slow).toContain('正在描绘山川屋舍…')
    expect(slow).toContain('地图较大')
    expect(loadHint(999999, loadView('baking'))).toBe(slow)
    expect(loadHint(SLOW_LOAD_MS, loadView('baking'))).not.toBe('100%')
    expect(shouldHide({ ...loadView('baking'), label: slow })).toBe(false)
  })

  it('已就绪或耗时非法时不追加安抚文案', () => {
    expect(loadHint(999999, loadView('worldReady'))).toBe('一切就绪')
    for (const t of [NaN, Infinity, -Infinity, -5]) {
      expect(loadHint(t, loadView('baking'))).toBe('正在描绘山川屋舍…')
    }
  })

  it('空文案阶段超时只给安抚句', () => {
    expect(loadHint(SLOW_LOAD_MS, loadView('idle'))).toContain('地图较大')
  })
})

describe('maskA11y', () => {
  it('加载中用 polite 播报并把控件标成 busy，就绪后收掉', () => {
    const loading = maskA11y(loadView('baking'), false)
    expect(loading.live).toBe('polite')
    expect(loading.busy).toBe(true)
    expect(loading.animateBar).toBe(true)
    const done = maskA11y(loadView('worldReady'), false)
    expect(done.live).toBe('off')
    expect(done.busy).toBe(false)
  })

  it('减少动效偏好只关掉进度条动画，不影响播报与 busy', () => {
    const reduced = maskA11y(loadView('baking'), true)
    expect(reduced.animateBar).toBe(false)
    expect(reduced.live).toBe('polite')
    expect(reduced.busy).toBe(true)
    expect(maskA11y(loadView('worldReady'), true).animateBar).toBe(false)
  })
})

describe('canDeclareWorldReady', () => {
  const ready = { online: true, needsResync: false, groundBaked: true }

  it('在线、已同步、地面首帧已烤，三个条件缺一不可', () => {
    expect(canDeclareWorldReady(ready)).toBe(true)
    expect(canDeclareWorldReady({ ...ready, online: false })).toBe(false)
    expect(canDeclareWorldReady({ ...ready, needsResync: true })).toBe(false)
    expect(canDeclareWorldReady({ ...ready, groundBaked: false })).toBe(false)
  })

  it('连接慢或首帧还没烤好时绝不提前宣布就绪', () => {
    expect(canDeclareWorldReady({
      online: false, needsResync: true, groundBaked: false,
    })).toBe(false)
    expect(canDeclareWorldReady({
      online: true, needsResync: false, groundBaked: false,
    })).toBe(false)
  })
})

describe('shouldEmitWorldReady', () => {
  const gate = { online: true, needsResync: false, groundBaked: true }

  it('只发一次：已经发过就不再重复推里程碑', () => {
    expect(shouldEmitWorldReady(false, gate)).toBe(true)
    expect(shouldEmitWorldReady(true, gate)).toBe(false)
  })

  it('门控不满足时不发，重进场景重置 sent 后能再发', () => {
    expect(shouldEmitWorldReady(false, { ...gate, groundBaked: false })).toBe(false)
    expect(shouldEmitWorldReady(false, { ...gate, online: false })).toBe(false)
    // 场景复用时 init 把 sent 重置成 false，首帧依旧能再报一次
    expect(shouldEmitWorldReady(false, gate)).toBe(true)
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

describe('shouldHide', () => {
  it('只有「世界首帧已就绪且 100%」才摘遮罩', () => {
    for (const s of ['idle', 'submitting', 'booting', 'baking', 'sceneReady'] as LoadStage[]) {
      expect(shouldHide(loadView(s))).toBe(false)
    }
    expect(shouldHide(loadView('worldReady'))).toBe(true)
    // 两个条件缺一不可：光有 done 或光有 100% 都不摘
    expect(shouldHide({ percent: 100, label: 'x', done: false })).toBe(false)
    expect(shouldHide({ percent: 99, label: 'x', done: true })).toBe(false)
  })
})

describe('percentLabel', () => {
  it('百分比文案按夹取后的值输出，永远带 % 号', () => {
    expect(percentLabel(loadView('idle'))).toBe('0%')
    expect(percentLabel(loadView('baking'))).toBe('55%')
    expect(percentLabel(loadView('worldReady'))).toBe('100%')
    expect(percentLabel({ percent: 999, label: '', done: false })).toBe('100%')
    expect(percentLabel({ percent: NaN, label: '', done: false })).toBe('0%')
  })
})

describe('maskDecision', () => {
  it('把一份进度视图翻译成遮罩要写的全部属性', () => {
    const d = maskDecision(loadView('baking'))
    expect(d).toEqual({
      visible: true,
      barPercent: 55,
      label: '正在描绘山川屋舍…',
      percentText: '55%',
      ariaValueNow: 55,
    })
  })

  it('worldReady 时 visible=false，其余阶段可见', () => {
    expect(maskDecision(loadView('worldReady')).visible).toBe(false)
    for (const s of ['submitting', 'booting', 'baking', 'sceneReady'] as LoadStage[]) {
      expect(maskDecision(loadView(s)).visible).toBe(true)
    }
  })

  it('非法的百分比不会写进 DOM 宽度或 ARIA', () => {
    const d = maskDecision({ percent: -12, label: 'x', done: false })
    expect(d.barPercent).toBe(0)
    expect(d.ariaValueNow).toBe(0)
    expect(d.percentText).toBe('0%')
  })
})

/** 把前面所有纯函数串成一次完整入场，钉死「玩家从头到尾看到什么」。 */
describe('一次完整入场的端到端状态序列', () => {
  it('里程碑单调推进，只有终点报完成，文案与无障碍属性全程自洽', () => {
    let v = loadView('idle')
    const seen: number[] = []
    const flow: LoadStage[] = [
      'submitting', 'booting', 'baking', 'sceneReady', 'connecting', 'worldReady',
    ]
    for (const s of flow) {
      v = advanceView(v, s)
      seen.push(v.percent)
      const d = maskDecision(v)
      const a = maskA11y(v, false)
      expect(d.barPercent).toBe(v.percent)
      expect(d.percentText).toBe(percentLabel(v))
      expect(d.visible).toBe(!shouldHide(v))
      expect(a.busy).toBe(d.visible)
      // 慢加载安抚只追加，不改变完成判据
      expect(shouldHide({ ...v, label: loadHint(999999, v) })).toBe(shouldHide(v))
      expect(shouldEmitWorldReady(true, {
        online: true, needsResync: false, groundBaked: true,
      })).toBe(false)
    }
    expect(seen).toEqual([6, 22, 55, 82, 88, 100])
    expect(v.done).toBe(true)
    expect(loadHint(999999, v)).toBe('一切就绪')
  })

  it('乱序与重复的迟到事件无法污染已完成的终态', () => {
    let v = loadView('idle')
    for (const s of ['submitting', 'booting', 'baking', 'worldReady'] as LoadStage[]) {
      v = advanceView(v, s)
    }
    const done = v
    for (const late of ['idle', 'submitting', 'baking', 'connecting'] as LoadStage[]) {
      v = advanceView(v, late)
      expect(v).toEqual(done)
    }
  })
})
