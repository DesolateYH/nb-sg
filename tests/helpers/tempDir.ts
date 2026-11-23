import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/** 建一个带前缀的临时目录；cleanup 可重复调用。 */
export function makeTempDir(prefix = 'nbsg-test-'): { dir: string; cleanup: () => void } {
  const dir = mkdtempSync(join(tmpdir(), prefix))
  let cleaned = false
  return {
    dir,
    cleanup: () => {
      if (cleaned) return
      cleaned = true
      rmSync(dir, { recursive: true, force: true })
    },
  }
}

/** 回调结束（含抛异常）后保证清理，避免测试残留目录污染后续用例。 */
export function withTempDir<T>(fn: (dir: string) => T, prefix = 'nbsg-test-'): T {
  const { dir, cleanup } = makeTempDir(prefix)
  try {
    return fn(dir)
  } finally {
    cleanup()
  }
}
