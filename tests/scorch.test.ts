import { describe, it, expect } from 'vitest'
import {
  SCORCH_CAP, SCORCH_LIFE_MS, Scorch, markForCast, markKindOf, markOfProj,
} from '../client/render/scorch'
import { CLASSES } from '../shared/classes'
import type { ClassId, ProjKind } from '../shared/types'

/** Graphics 的替身：只记调用次数，不做别的 */
const stubG = () => {
  const calls: string[] = []
  const rec = (n: string) => (): unknown => { calls.push(n); return undefined }
  return {
    calls,
    clear: rec('clear'),
    fillStyle: rec('fillStyle'),
    fillEllipse: rec('fillEllipse'),
    lineStyle: rec('lineStyle'),
    strokeEllipse: rec('strokeEllipse'),
    beginPath: rec('beginPath'),
    moveTo: rec('moveTo'),
    lineTo: rec('lineTo'),
    strokePath: rec('strokePath'),
  }
}

describe('markKindOf', () => {
  it('三种元素弹丸各留一种痕', () => {
    expect(markKindOf('yinyangshi', 'chiyanxi')).toBe('scorch')
    expect(markKindOf('yinyangshi', 'jinshe')).toBe('spark')
    expect(markKindOf('xianshushi', 'hanbing')).toBe('frost')
  })

  it('非元素的远程不留 —— 每一招都留痕的话地面两分钟就糊成一片', () => {
    expect(markKindOf('youxia', 'baiyujian')).toBe(null)
    expect(markKindOf('youxia', 'xuanfeng')).toBe(null)
    expect(markKindOf('huanling', 'lingming')).toBe(null)
    expect(markKindOf('xianshushi', 'shuipu')).toBe(null)
  })

  it('近战不留，除了阴阳士那两条没有弹丸的火招', () => {
    expect(markKindOf('jianshi', null)).toBe(null)
    expect(markKindOf('haojie', null)).toBe(null)
    expect(markKindOf('yinyangshi', null)).toBe('scorch')
  })

  it('对每个职业的每一招都给得出答案，不抛错', () => {
    for (const cfg of Object.values(CLASSES)) {
      for (const m of [cfg.attack, ...cfg.moves]) {
        const proj = m.spec.kind === 'projectile' ? m.spec.proj : null
        const k = markKindOf(cfg.id as ClassId, proj as ProjKind | null)
        expect(k === null || ['scorch', 'frost', 'spark'].includes(k)).toBe(true)
      }
    }
  })

  /**
   * 弹丸爆点那一处只有 kind、没有职业（ProjNet 里就这两个字段），
   * 所以需要一个不吃职业的入口 —— 而不是在调用点传一个假的职业进去。
   */
  it('markOfProj 与 markKindOf 在有弹丸时给同一个答案', () => {
    for (const p of ['chiyanxi', 'jinshe', 'hanbing', 'baiyujian', 'shuipu',
      'lingming', 'xuanfeng'] as ProjKind[]) {
      expect(markOfProj(p), p).toBe(markKindOf('yinyangshi', p))
      expect(markOfProj(p), p).toBe(markKindOf('youxia', p))
    }
  })
})

describe('Scorch', () => {
  it('落一处就有一处活着', () => {
    const s = new Scorch(stubG() as never)
    s.add(0, 100, 100, 80, 'scorch')
    expect(s.liveCount(0)).toBe(1)
  })

  it('到寿就自然消失，不用单独清理', () => {
    const s = new Scorch(stubG() as never)
    s.add(0, 100, 100, 80, 'scorch')
    expect(s.liveCount(SCORCH_LIFE_MS - 1)).toBe(1)
    expect(s.liveCount(SCORCH_LIFE_MS + 1)).toBe(0)
  })

  it(`最多 ${SCORCH_CAP} 处 —— 满了覆盖最旧的，不无限长`, () => {
    const s = new Scorch(stubG() as never)
    for (let i = 0; i < SCORCH_CAP * 3; i++) s.add(0, i, i, 40, 'frost')
    expect(s.liveCount(0)).toBe(SCORCH_CAP)
  })

  it('每帧先 clear —— 不清的话痕迹会一层层叠死', () => {
    const g = stubG()
    const s = new Scorch(g as never)
    s.add(0, 10, 10, 40, 'spark')
    s.draw(0)
    expect(g.calls[0]).toBe('clear')
  })

  it('过期之后一条绘制指令都不发', () => {
    const g = stubG()
    const s = new Scorch(g as never)
    s.add(0, 10, 10, 40, 'scorch')
    s.draw(SCORCH_LIFE_MS + 100)
    expect(g.calls).toEqual(['clear'])
  })

  it('雷痕会画折线，焦痕不会 —— 两种痕的形要分得开', () => {
    const a = stubG()
    const b = stubG()
    const sa = new Scorch(a as never)
    sa.add(0, 0, 0, 40, 'spark')
    sa.draw(0)
    const sb = new Scorch(b as never)
    sb.add(0, 0, 0, 40, 'scorch')
    sb.draw(0)
    expect(a.calls).toContain('strokePath')
    expect(b.calls).not.toContain('strokePath')
  })
})

/**
 * 「这一招在地上留什么、留在哪」是一个**纯判断**，所以从 GameScene 里挪了出来。
 *
 * 挪的直接原因：验这一轮时我拿 `--slot 2` 去拍阴阳士的点地圆，拍了三张空图 ——
 * 脚本的 `--slot` 是 1 起的，第 2 格才是狂炎涌，而第 1 格火炎是**弹丸**，
 * 弹丸的痕在爆点落、不在出招时落。判断藏在场景类里的时候，这种错只能靠拍图发现，
 * 而拍图恰好是最贵、最容易把「参数给错」读成「功能没做」的验法。
 */
describe('markForCast', () => {
  const at = (cls: ClassId, slot: number, extra: Record<string, number> = {}) =>
    markForCast({ cls, slot, x: 2400, y: 2400, facing: 0, ...extra })

  it('狂炎涌（阴阳士第 2 格，0 起算是 1）留一处焦痕', () => {
    const m = at('yinyangshi', 1, { tx: 2500, ty: 2400 })
    expect(m).not.toBe(null)
    expect(m!.kind).toBe('scorch')
  })

  /** 弹丸招式在**出招时**不留痕 —— 痕在弹丸爆的那一处落，走 markOfProj */
  it('弹丸招式出招时不留痕', () => {
    for (const slot of [0, 2, 3, 4, 5, 6]) expect(at('yinyangshi', slot), `slot ${slot}`).toBe(null)
    expect(at('yinyangshi', -1)).toBe(null) // 普攻火炎也是弹丸
  })

  it('非元素职业的每一招都不留痕', () => {
    for (const cls of ['jianshi', 'haojie', 'youxia', 'huanling'] as ClassId[]) {
      for (let slot = -1; slot < 8; slot++) {
        expect(at(cls, slot), `${cls} ${slot}`).toBe(null)
      }
    }
  })

  it('学不到的格子（超出招式表）不抛错，返回 null', () => {
    expect(at('yinyangshi', 99)).toBe(null)
  })

  it('未知职业 id 的普攻（slot<0）不留痕，返回 null 而不是抛 TypeError', () => {
    expect(markForCast({
      cls: 'bogus' as ClassId, slot: -1, x: 2400, y: 2400, facing: 0,
    })).toBe(null)
  })

  /**
   * 痕迹要落在**实际结算的那个点**上。服务端用 shared/aim 的 clampToRange
   * 把落点夹到射程内，客户端画圈那一处（Effects.groundAoeLanding）也走同一个函数
   * —— 三处对不上的话「地上烧焦的圈」和「实际吃伤害的圈」就不是一个圈。
   */
  it('落点超出射程时夹到射程边上，不是玩家点的那个原始位置', () => {
    const far = at('yinyangshi', 1, { tx: 2400 + 9999, ty: 2400 })!
    const range = 224 // 狂炎涌的射程
    expect(far.x - 2400).toBeCloseTo(range, 0)
    expect(far.y).toBeCloseTo(2400, 0)
  })

  it('不给落点时落在正前方一个射程处 —— 和服务端同一条规则', () => {
    const m = at('yinyangshi', 1)!
    expect(m.x).toBeGreaterThan(2400)
    expect(m.y).toBeCloseTo(2400, 0)
  })

  it('痕的半径就是判定半径 —— 画得比判定大就是在骗人', () => {
    expect(at('yinyangshi', 1, { tx: 2500, ty: 2400 })!.r).toBe(80)
  })

  it('对每个职业的每一格都给得出答案，不抛错', () => {
    for (const cfg of Object.values(CLASSES)) {
      for (let slot = -1; slot < cfg.moves.length; slot++) {
        const m = at(cfg.id as ClassId, slot)
        if (m !== null) {
          expect(Number.isFinite(m.x) && Number.isFinite(m.y), `${cfg.id} ${slot}`).toBe(true)
          expect(m.r, `${cfg.id} ${slot}`).toBeGreaterThan(0)
        }
      }
    }
  })
})
