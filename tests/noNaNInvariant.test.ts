import { describe, it, expect } from 'vitest'
import { clampMoveVector, clampDt, finitePos } from '../shared/moveGuard'
import { accelerateToward, damp } from '../shared/moveDynamics'
import { zoneForLevel } from '../shared/zoneForLevel'
import { nearNpc } from '../shared/npc'
import { captureRoll } from '../shared/pet'
import { valuePerSlot } from '../shared/economyText'
import { MERCHANT } from '../shared/npc'
import { forAll } from './helpers/forAll'
import { typeConfusion } from './helpers/hostile'
import { float } from './helpers/arbitraries'
import { type Rng } from './helpers/rng'

const finite = (v: unknown) => typeof v !== 'number' || Number.isFinite(v)
/** 向量返回值要逐分量查，不能让 typeof !== 'number' 短路掉。 */
const finiteVec = (p: { x: number; y: number }) => Number.isFinite(p.x) && Number.isFinite(p.y)

describe('跨纯函数的 no-NaN 不变量', () => {
  it('向量检查逐分量，NaN 分量不能被放过', () => {
    expect(finiteVec({ x: 1, y: 2 })).toBe(true)
    expect(finiteVec({ x: NaN, y: 2 })).toBe(false)
    expect(finiteVec({ x: 1, y: Infinity })).toBe(false)
  })

  it('类型混淆输入不抛且数值输出不为 NaN/Infinity', () => {
    const arb = (r: Rng) => ({ v: typeConfusion(r), f: float(-1e6, 1e6)(r) })
    const res = forAll(arb, ({ v, f }) => {
      try {
        // 把同一个脏值喂给所有守门函数；任何一个把 NaN/Infinity 放出去都算失败。
        return finiteVec(clampMoveVector(v as number, f, f))
          && finiteVec(clampMoveVector(f, v as number, f))
          && finite(clampDt(v as number, f))
          && finite(accelerateToward(v as number, f, f, f, f))
          && finite(damp(v as number, f, f, f))
          && finite(valuePerSlot(v as never))
          && finite(captureRoll(v as number, f) === true ? 1 : 0)
          && typeof zoneForLevel(v as number) === 'string'
          && typeof nearNpc(MERCHANT, v as number, f) === 'boolean'
          && finiteVec(finitePos({ x: v as number, y: f }))
      } catch {
        return false
      }
    }, { seed: 91, runs: 300 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
  })
})
