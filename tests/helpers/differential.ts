import { type Arbitrary } from './arbitraries'
import { forAll, type ForAllOptions, type ForAllResult } from './forAll'

export interface DifferentialOptions<I, O> extends ForAllOptions<I> {
  eq?: (a: O, b: O) => boolean
}

/**
 * 对拍：同一输入喂给实现与参考（oracle），逐例比较。
 * 失败记下种子与反例，可原样重放；eq 可传容差比较。
 */
export function checkEquivalent<I, O>(
  arb: Arbitrary<I>,
  impl: (i: I) => O,
  oracle: (i: I) => O,
  opts: DifferentialOptions<I, O> = {},
): ForAllResult<I> {
  const eq = opts.eq ?? ((a: O, b: O) => Object.is(a, b))
  return forAll(arb, (i) => {
    try {
      return eq(impl(i), oracle(i))
    } catch (e) {
      throw e
    }
  }, opts)
}
