import { describe, expect, it } from 'vitest'
import {
  CLIENT_MSG_TYPES, deepNestFrame, generateBoundaryCases, generateFuzzCases,
  hugeFrameFrame, isSafeParseResult, nonFiniteFrame,
} from '../shared/protocolFuzzGen'

describe('protocolFuzzGen 变异硬化：形状判定的环与异常分支、生成器的整数化', () => {
  it('有环但字段干净的结果不误判为不安全', () => {
    const o: Record<string, unknown> = { t: CLIENT_MSG_TYPES[0] }
    o.self = o
    expect(isSafeParseResult(o)).toBe(true)
  })

  it('读取属性抛错的结果按不安全处理，而不是放行', () => {
    const o = { t: CLIENT_MSG_TYPES[0], get bad(): unknown { throw new Error('boom') } }
    expect(isSafeParseResult(o)).toBe(false)
  })

  it('生成用例数向下取整（2.5 条按 2 条计）', () => {
    expect(generateFuzzCases(1, 2.5)).toHaveLength(2)
  })

  it('固定种子下截断帧的切点稳定（不因取整方向变化而挪动）', () => {
    expect(generateFuzzCases(1, 60)[3].raw).toBe('{"t":"join","nickname":"赵子龙')
  })

  it('嵌套深度为 2 时输出精确结构，小数深度向下取整', () => {
    expect(deepNestFrame(2)).toBe('{"t":"chat","text":{"a":{"a":{"t":"leaf"}}}}')
    expect(deepNestFrame(2.5)).toBe(deepNestFrame(2))
  })

  it('非有限下标按整数向下取整（1.5 与 1 得到同一帧）', () => {
    expect(nonFiniteFrame(1.5)).toBe(nonFiniteFrame(1))
  })

  it('超大帧长度按整数向下取整', () => {
    expect(hugeFrameFrame(100.5)).toBe(hugeFrameFrame(100))
  })

  it('边界用例固定为 12 条，且非有限帧这一组的下标稳定', () => {
    const cases = generateBoundaryCases(1)
    expect(cases).toHaveLength(12)
    expect(cases[2].raw).toBe('{"t":"input","inputs":[{"seq":1,"cmd":{"type":"cast","slot":-Infinity}}]}')
    expect(cases[6].raw).toBe('{"t":"input","inputs":[{"seq":1e309,"cmd":null}]}')
    expect(cases[10].raw).toBe('{"t":"useItem","slot":NaN}')
  })
})
