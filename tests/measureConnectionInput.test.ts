import { describe, it, expect } from 'vitest'
import { spawn } from 'node:child_process'

/** measure-connection.mjs 的 --stall 写错要在开头就说人话退出，别等到 samples.at(-1) 抛栈。 */
async function run(args: string[]): Promise<{ status: number | null; out: string }> {
  return await new Promise((resolve, reject) => {
    const child = spawn('npx', ['tsx', 'scripts/measure-connection.mjs', ...args],
      { cwd: process.cwd() })
    let out = ''
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (d: string) => { out += d })
    child.stderr.on('data', (d: string) => { out += d })
    const timer = setTimeout(() => {
      child.kill('SIGKILL')
      reject(new Error(`script timed out: ${out}`))
    }, 120_000)
    child.on('close', (code) => { clearTimeout(timer); resolve({ status: code, out }) })
  })
}

describe('measure-connection.mjs 的参数边界', () => {
  it.each(['0'])('--stall=%s 时干净报错退出，不在 samples.at(-1) 上抛 TypeError',
    async (v) => {
      const { status, out } = await run(['--stall', v, '--sec', '1', '--bots', '1'])
      expect(status, out).toBe(1)
      expect(out).not.toContain('TypeError')
      expect(out).toMatch(/stall/)
    }, 150_000)
})
