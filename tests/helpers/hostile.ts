import { type Rng } from './rng'

/** 原型链上的键：普通对象 `PROJ_COLOR[k]` 取到的是函数/对象，而不是 undefined。 */
export const PROTO_KEYS = ['__proto__', 'toString', 'constructor', 'hasOwnProperty'] as const

export const protoKey = (r: Rng): string =>
  r.pick([...PROTO_KEYS, 'unknown_kind'])

/** 协议/存档脏数据常见的类型混淆值。 */
export function typeConfusion(r: Rng): unknown {
  return r.pick([
    null,
    undefined,
    0,
    -1,
    1.5,
    NaN,
    Infinity,
    '__proto__',
    'toString',
    {},
    [],
    ['a'],
    () => 1,
    Symbol('x'),
  ] as unknown[])
}
