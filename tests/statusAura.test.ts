import { describe, it, expect } from 'vitest'
import { AURA_MAX, auraFor, auraMotes } from '../client/render/statusAura'
import { STATUSES, type StatusId } from '../shared/status'
import type { StatusNet } from '../shared/protocol'

const st = (id: StatusId, over: Partial<StatusNet> = {}): StatusNet => ({
  id, remain: 5, mag: 1, stacks: 1, ...over,
})

describe('auraFor', () => {
  it('空列表给空数组', () => {
    expect(auraFor([])).toEqual([])
  })

  /**
   * 快照里状态字段可能整个缺失（undefined）或被显式置成 null。
   * 现在第一行就裸读 list.length，这两种值都会抛 TypeError，
   * 让整层状态光效跟着一起消失 —— 和 iconRow 的「空元素不抛错」是同一类问题。
   */
  it('null / undefined 列表不抛错，当作空列表', () => {
    expect(() => auraFor(null as never)).not.toThrow()
    expect(() => auraFor(undefined as never)).not.toThrow()
    expect(auraFor(null as never)).toEqual([])
    expect(auraFor(undefined as never)).toEqual([])
  })

  /**
   * 兄弟函数 iconRow 用 !Array.isArray 挡住一切非数组。
   * 状态字段可能来自坏包/旧存档：数字、字符串、类数组、Set、布尔。
   * 数字/类数组/布尔会在 for..of 抛错；Set 虽然能迭代却会把「不是快照列表」的
   * 东西当状态画出来 —— 两者都该按空列表处理。
   */
  it('非数组输入不抛错也不画出东西，与 iconRow 的守门一致', () => {
    const bads: unknown[] = [
      42, 'zhongdu', true, { length: 1, 0: st('zhongdu') },
      new Set([st('zhongdu')]),
    ]
    for (const bad of bads) {
      expect(() => auraFor(bad as never), String(bad)).not.toThrow()
      expect(auraFor(bad as never), String(bad)).toEqual([])
    }
  })

  it('颜色取自状态目录，不在这儿写第二份', () => {
    expect(auraFor([st('zhongdu')])[0].color).toBe(STATUSES.zhongdu.color)
    expect(auraFor([st('zaisheng')])[0].color).toBe(STATUSES.zaisheng.color)
  })

  it('按 effect 分四种画法 —— 目录里已经有的分类，不再造一套', () => {
    expect(auraFor([st('zhongdu')])[0].kind).toBe('dot')
    expect(auraFor([st('zaisheng')])[0].kind).toBe('regen')
    expect(auraFor([st('fuzu')])[0].kind).toBe('slow')
    expect(auraFor([st('xuanyun')])[0].kind).toBe('block')
  })

  /**
   * 身上同时挂四五条是常事（追魂 + 缚足 + 中毒 + 再生）。
   * 全画出来的话角色被自己的特效糊住，而这一层的用途正是「一眼看出他中了什么」。
   */
  it(`最多 ${AURA_MAX} 种，按「能不能动 > 掉血 > 走不动 > 回血」取舍`, () => {
    const all = auraFor([
      st('zaisheng'), st('fuzu'), st('zhongdu'), st('xuanyun'), st('zhuihun'),
    ])
    expect(all).toHaveLength(AURA_MAX)
    expect(all.map((a) => a.kind)).toEqual(['block', 'dot'])
  })

  it('同一种画法只出现一次 —— 三条 DoT 不该画三层一样的泡', () => {
    const a = auraFor([st('zhongdu'), st('zhuihun'), st('zhisi')])
    expect(a.filter((x) => x.kind === 'dot')).toHaveLength(1)
  })

  it('同一种里取最有害的那条的颜色，且与列表顺序无关', () => {
    const one = auraFor([st('zhongdu'), st('zhuihun')])
    const two = auraFor([st('zhuihun'), st('zhongdu')])
    expect(one).toEqual(two)
  })

  /**
   * 注释承诺「并列时按 id 定序」，代码原来按颜色数值大小取。
   * 颜色是任意的，按色值取会让「显示哪一种同类状态」取决于配色而不是稳定标识。
   * 这里用两个同类、同强度、不可叠的状态（shehun / zhongdu，都是 dot、0.55）
   * 把机制钉住：按 id 应取较小的 shehun，而按色值会取 zhongdu。
   */
  it('并列时按 id 定序，不按色值大小', () => {
    const a = auraFor([st('zhongdu'), st('shehun')])
    expect(a[0].color).toBe(STATUSES.shehun.color)
    const b = auraFor([st('shehun'), st('zhongdu')])
    expect(b[0].color).toBe(STATUSES.shehun.color)
  })

  /**
   * 滚动发布时，旧客户端的快照里可能出现新服务端加的状态 id。
   * `STATUSES[s.id]` 是 undefined，再读 `.effect` 会整层渲染抛错 ——
   * 一个不认识的字段不该让屏幕上所有人的光效一起消失。
   */
  it('未知状态 id 跳过而不是抛错', () => {
    const unknown = {
      id: '__nope__', remain: 1, mag: 0, stacks: 1,
    } as unknown as StatusNet
    expect(() => auraFor([unknown])).not.toThrow()
    expect(auraFor([unknown])).toEqual([])
  })

  it('已知与未知混在一起时只画已知的那条', () => {
    const unknown = {
      id: '__nope__', remain: 1, mag: 0, stacks: 1,
    } as unknown as StatusNet
    const a = auraFor([unknown, st('zhongdu')])
    expect(a).toHaveLength(1)
    expect(a[0].kind).toBe('dot')
    expect(a[0].color).toBe(STATUSES.zhongdu.color)
  })

  it('叠层进强度：追魂风箭十层的泡比一层多', () => {
    const one = auraFor([st('zhuihunfengjian', { stacks: 1 })])[0]
    const ten = auraFor([st('zhuihunfengjian', { stacks: 10 })])[0]
    expect(ten.intensity).toBeGreaterThan(one.intensity)
    expect(ten.intensity).toBeLessThanOrEqual(1)
  })

  /**
   * `slice(0, max)` 在 max 为负时是从**尾部**截，不是「一个都不要」。
   * 两条以上时就会留下前面几条 —— 调用方把配额算成负数（例如
   * 「本帧预算已用完」）时，本该静默的光效反而还在画。
   */
  it('max 为负时返回空，而不是从尾部截断', () => {
    expect(auraFor([st('zhongdu')], -1)).toEqual([])
    expect(auraFor([st('zhongdu'), st('zaisheng')], -1)).toEqual([])
    expect(auraFor([
      st('zhongdu'), st('zaisheng'), st('fuzu'), st('xuanyun'),
    ], -1)).toEqual([])
  })

  it('max 为 0 时返回空', () => {
    expect(auraFor([st('zhongdu')], 0)).toEqual([])
  })

  it('正数上限照常工作 —— 修负数是收窄，不是改语义', () => {
    expect(auraFor([st('zhongdu')], 1)).toHaveLength(1)
    expect(auraFor([st('zhongdu'), st('zaisheng')], 1)).toHaveLength(1)
    expect(auraFor([st('zhongdu'), st('zaisheng')])).toHaveLength(2)
  })

  it('强度落在 0..1 —— 画法层拿它当比例用', () => {
    for (const id of Object.keys(STATUSES) as StatusId[]) {
      for (const stacks of [1, 3, 10, 99]) {
        const a = auraFor([st(id, { stacks })])[0]
        expect(a.intensity, `${id} ×${stacks}`).toBeGreaterThan(0)
        expect(a.intensity, `${id} ×${stacks}`).toBeLessThanOrEqual(1)
      }
    }
  })

  it('叠层非有限或为负时强度仍是 0..1 的有限数', () => {
    for (const stacks of [NaN, Infinity, -Infinity, -1, -99]) {
      const a = auraFor([st('zhuihunfengjian', { stacks })])[0]
      expect(Number.isFinite(a.intensity), `stacks=${stacks}`).toBe(true)
      expect(a.intensity, `stacks=${stacks}`).toBeGreaterThanOrEqual(0)
      expect(a.intensity, `stacks=${stacks}`).toBeLessThanOrEqual(1)
    }
  })
})

describe('auraMotes', () => {
  const aura = auraFor([st('zhongdu')])[0]

  it('点数随强度增加，但有上限', () => {
    const weak = auraMotes({ ...aura, intensity: 0.1 }, 0)
    const strong = auraMotes({ ...aura, intensity: 1 }, 0)
    expect(strong.length).toBeGreaterThan(weak.length)
    expect(strong.length).toBeLessThanOrEqual(9)
  })

  it('同一时刻同一强度算出来逐点相同 —— 不能每帧抖', () => {
    expect(auraMotes(aura, 1234)).toEqual(auraMotes(aura, 1234))
  })

  it('时间往前走，点也在动', () => {
    const a = auraMotes(aura, 0)
    const b = auraMotes(aura, 400)
    expect(a).not.toEqual(b)
  })

  it('点全部落在角色附近的一个小范围里，不会飞出去', () => {
    for (const kind of ['dot', 'regen', 'slow', 'block'] as const) {
      for (let t = 0; t < 3000; t += 97) {
        for (const p of auraMotes({ ...aura, kind }, t)) {
          expect(Math.abs(p.dx), `${kind}@${t}`).toBeLessThanOrEqual(30)
          expect(p.dy, `${kind}@${t}`).toBeLessThanOrEqual(12)
          expect(p.dy, `${kind}@${t}`).toBeGreaterThanOrEqual(-60)
          expect(p.r).toBeGreaterThan(0)
          expect(p.alpha).toBeGreaterThanOrEqual(0)
          expect(p.alpha).toBeLessThanOrEqual(1)
        }
      }
    }
  })

  it('缚足的点贴着地面（dy 接近 0），再生的点在往上飘', () => {
    const slow = auraMotes({ ...aura, kind: 'slow' }, 500)
    const regen = auraMotes({ ...aura, kind: 'regen' }, 500)
    expect(Math.max(...slow.map((p) => Math.abs(p.dy)))).toBeLessThan(14)
    expect(Math.min(...regen.map((p) => p.dy))).toBeLessThan(-10)
  })
})
