import { spawn } from 'node:child_process'

/**
 * spawn 型用例的统一起手式。
 *
 * 旧代码在每个 *Input.test.ts 里各抄一份 `spawn('npx', ['tsx', script, ...])`：
 * npx 每次都要做一次本地 bin 解析，多 lane 抢 CPU 时冷启可达 30s+，正是
 * 90s 超时 flake 的来源。这里直接用当前 node + `--import tsx` 装载器：
 * 行为等价（这些脚本都靠 tsx 解析扩展名缺省的 .ts 导入），但少了 npx 这一层。
 */
export const KILL_MS = 120_000
export const TEST_MS = 150_000

export interface SpawnSpec {
  cmd: string
  args: string[]
}

export interface RunResult {
  status: number | null
  signal: NodeJS.Signals | null
  out: string
  stdout: string
  stderr: string
  /** 实际用的 spawn 参数，便于测试与超时报错里诊断起手式。 */
  spec: SpawnSpec
}

export interface RunOptions {
  killMs?: number
  cwd?: string
  env?: NodeJS.ProcessEnv
}

/** 起一个仓库脚本（tsx 装载器在场），采集输出到退出，带 kill timer。
 *  挂住的子进程被 SIGKILL 后以可读错误 reject，不会留下孤儿子进程。 */
export function runScript(
  script: string,
  args: string[] = [],
  opts: RunOptions = {},
): Promise<RunResult> {
  const killMs = opts.killMs ?? KILL_MS
  const spec: SpawnSpec = {
    cmd: process.execPath,
    args: ['--import', 'tsx', script, ...args],
  }
  return new Promise<RunResult>((resolve, reject) => {
    let stdout = ''
    let stderr = ''
    let out = ''
    let settled = false
    let timedOut = false
    let signal: NodeJS.Signals | null = null

    // detached 让子进程成为进程组组长；超时时对 -pid 发信号可连孙进程一起收掉。
    // 这些脚本会再起 WebSocket 服务 / Chromium，只杀直接子进程会留下孤儿，
    // 而孤儿若继承了 stdio 写端，'close' 永远不触发，runScript 就吊住了。
    const child = spawn(spec.cmd, spec.args, {
      cwd: opts.cwd ?? process.cwd(),
      env: opts.env,
      detached: true,
    })

    const timer = setTimeout(() => {
      timedOut = true
      try {
        if (child.pid) process.kill(-child.pid, 'SIGKILL')
        else child.kill('SIGKILL')
      } catch {
        // 进程组已不存在（例如刚退出）——兜底仍直接杀一次。
        child.kill('SIGKILL')
      }
    }, killMs)

    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (d: string) => { stdout += d; out += d })
    child.stderr.on('data', (d: string) => { stderr += d; out += d })

    child.on('error', (err) => {
      clearTimeout(timer)
      if (!settled) { settled = true; reject(err) }
    })

    child.on('close', (code, sig) => {
      clearTimeout(timer)
      signal = sig
      if (settled) return
      settled = true
      if (timedOut) {
        reject(new Error(`script timed out after ${killMs}ms (signal ${sig}): ${out}`))
        return
      }
      resolve({ status: code, signal, out, stdout, stderr, spec })
    })
  })
}
