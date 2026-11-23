import { configDefaults, defineConfig } from 'vitest/config'

/**
 * 多 lane 并发时的快速本地门禁：排除 spawn 型用例（它们各起 npx/tsx，
 * 是高负载下 90s 超时 flake 的来源），关掉文件并行以降低 worker 启动超时。
 * 全量验收仍用默认的 `npm test`；这个配置只用来快速回归纯函数改动。
 */
export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    exclude: [
      ...configDefaults.exclude,
      'tests/measureMsgGapInput.test.ts',
      'tests/perfInput.test.ts',
      'tests/measureRouteInput.test.ts',
      'tests/measureConnectionInput.test.ts',
      'tests/shotInput.test.ts',
      'tests/verifyDeployGuard.test.ts',
      // 它自己也会起若干 tsx 子进程做 kill-timer 断言，同样受多 lane 负载影响。
      'tests/spawnScriptHelper.test.ts',
    ],
    pool: 'threads',
    fileParallelism: false,
  },
})
