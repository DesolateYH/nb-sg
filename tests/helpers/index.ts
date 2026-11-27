/**
 * 验证基建统一出口：写新测试时从这一处 import，不必记每个文件的路径。
 * 只做 re-export，不引入新逻辑；各模块仍有自己的自测文件。
 */
export * from './rng'
export * from './arbitraries'
export * from './forAll'
export * from './differential'
export * from './golden'
export * from './hostile'
export * from './factories'
export * from './tempDir'
export * from './spawnScript'
export * from './cleanFailure'

// 脚本侧的可复用纯工具也一并暴露，方便测试直接调用。
export * from '../../scripts/lib/cdp.mjs'
export * from '../../scripts/lib/coord.mjs'
export * from '../../scripts/lib/waitUntil.mjs'
export * from '../../scripts/lib/waitUntilGuard.mjs'
