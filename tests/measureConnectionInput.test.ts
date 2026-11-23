import { describe, it, expect } from 'vitest'
import { spawn } from 'node:child_process'

/**
 * measure-connection.mjs 量的是停止读取的客户端那一段 bufferedAmount 排队增速，
 * 跑的人会顺手试各种参数。--stall 写成 0 / 负数 / 非数字时一个样本都不采，
 * `samples.at(-1)[1]` 会甩一个 TypeError；要的是一句能看懂的参数错误并退出。
 */
async function run(args: string[]): Promise<{ status: number | null; out: string }> {
  return await new Promise((resolve, reject) => {
    // 这里用仓库本地的 tsx 而非 `npx tsx`：后者在本机 npm exec 会卡住不返回
    const child = spawn('./node_modules/.bin/tsx', ['scripts/measure-connection.mjs', ...args],
      { cwd: process.cwd() })
    let out = ''
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (d: string) => { out += d })
    child.stderr.on('data', (d: string) => { out += d })
    const timer = setTimeout(() => {
      child.kill('SIGKILL')
      reject(new Error(`script timed out: ${out}`))
    }, 45_000)
    child.on('close', (code) => { clearTimeout(timer); resolve({ status: code, out }) })
  })
}

describe('measure-connection.mjs 的参数边界', () => {
  it.each(['0', '-1', 'abc'])('--stall %s 时干净报错退出，不在 samples.at(-1)[1] 上抛 TypeError', async (v) => {
    const { status, out } = await run(['--stall', v, '--sec', '0'])
    expect(status, out).toBe(1)
    expect(out).not.toContain('TypeError')
    expect(out).toMatch(/stall/)
  }, 60_000)
})
