import { describe, it, expect } from 'vitest'
import { CHARGE_R0, chargeMotes, chargeProgress } from '../client/render/castCharge'
import { CLASSES, castTimeOf } from '../shared/classes'

describe('chargeProgress', () => {
  it('刚起手是 0，读完是 1', () => {
    expect(chargeProgress(0.6, 0.6)).toBe(0)
    expect(chargeProgress(0, 0.6)).toBe(1)
  })

  it('中间线性', () => {
    expect(chargeProgress(0.3, 0.6)).toBeCloseTo(0.5, 6)
  })

  /**
   * castSlot 是**纯客户端**的字段，castRemain 走快照 —— 重连之后会出现
   * 「快照说他在读条、本地不知道读的是哪一招」。那时候按 total=0 给 1 的话
   * 画出来是一圈满的弧，等于告诉玩家「读完了」，而他其实还在读。
   */
  it('总时长算不出来时给 null，不猜成 1，也不除零', () => {
    expect(chargeProgress(0, 0)).toBe(null)
    expect(chargeProgress(0.2, 0)).toBe(null)
  })

  it('remain 超出总时长或为负时都夹回 0..1', () => {
    expect(chargeProgress(9, 0.6)).toBe(0)
    expect(chargeProgress(-1, 0.6)).toBe(1)
  })

  /**
   * 远端玩家的 castRemain 是私有字段，客户端拿不到（只知道 anim === 'cast'）。
   * 那时候进度传 null —— 表现要退化成「不带进度的聚气」，而不是假装是 0 或 1。
   */
  it('拿不到进度时给 null，不假装是 0 或 1', () => {
    expect(chargeProgress(null, 0.6)).toBe(null)
  })

  it('非有限 remain/total 给 null，不把进度变成 NaN', () => {
    expect(chargeProgress(NaN, 0.6)).toBe(null)
    expect(chargeProgress(0.3, NaN)).toBe(null)
    expect(chargeProgress(Infinity, 0.6)).toBe(null)
    expect(chargeProgress(0.3, Infinity)).toBe(null)
  })
})

describe('chargeMotes', () => {
  it('点从外往里收 —— 这是「聚气」和「爆开」的分界', () => {
    const early = chargeMotes(0, 0.05)
    const late = chargeMotes(0, 0.95)
    const rOf = (ms: { dx: number; dy: number }[]) =>
      ms.reduce((a, m) => a + Math.hypot(m.dx, m.dy), 0) / ms.length
    expect(rOf(late)).toBeLessThan(rOf(early))
  })

  it('不带进度时也给得出点 —— 远端玩家走的就是这条路', () => {
    expect(chargeMotes(500, null).length).toBeGreaterThan(0)
  })

  it('同一时刻同一进度逐点相同，不每帧抖', () => {
    expect(chargeMotes(777, 0.4)).toEqual(chargeMotes(777, 0.4))
  })

  it('点全部落在起手半径以内', () => {
    for (let t = 0; t < 2000; t += 71) {
      for (const p of [0, 0.25, 0.5, 0.75, 1, null]) {
        for (const m of chargeMotes(t, p)) {
          expect(Math.hypot(m.dx, m.dy / 0.6), `${t}/${p}`)
            .toBeLessThanOrEqual(CHARGE_R0 + 0.001)
          expect(m.alpha).toBeGreaterThan(0)
          expect(m.alpha).toBeLessThanOrEqual(1)
        }
      }
    }
  })

  /**
   * timeMs 走的是网络快照 / 本地计时，progress 来自 chargeProgress；
   * 任一侧读到坏数值时都不能把 NaN 传给 Graphics 的 fillCircle。
   */
  it('坏时钟或坏进度退化成安全光点，不产出 NaN', () => {
    for (const motes of [chargeMotes(NaN, 0.5), chargeMotes(777, NaN)]) {
      expect(motes).toHaveLength(7)
      for (const m of motes) {
        expect(Number.isFinite(m.dx)).toBe(true)
        expect(Number.isFinite(m.dy)).toBe(true)
        expect(Number.isFinite(m.r)).toBe(true)
        expect(Number.isFinite(m.alpha)).toBe(true)
      }
    }
  })
})

describe('和招式表对得上', () => {
  /**
   * 蓄气的招式一共这些：阴阳士七条全部 + 仙术士寒冰刺。
   * 在这一轮之前，**只有狂炎涌（点地圆）有蓄气表现**，另外七条读条 0.6 秒
   * 一点画面都没有 —— 这条用例把「有几条招需要这套表现」钉住。
   */
  it('需要蓄气表现的招式有 8 条，不只狂炎涌那一条', () => {
    const charged: string[] = []
    for (const cfg of Object.values(CLASSES)) {
      cfg.moves.forEach((m, slot) => {
        if (castTimeOf(cfg.id, slot) > 0) charged.push(`${cfg.name}·${m.name}`)
      })
    }
    expect(charged).toHaveLength(8)
    // 其中只有一条是点地圆，另外七条原来完全没有表现
    const groundAoe = charged.filter((n) => n.includes('狂炎涌'))
    expect(groundAoe).toHaveLength(1)
  })
})
