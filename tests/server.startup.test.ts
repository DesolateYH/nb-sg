import { describe, it, expect, vi, afterEach } from 'vitest'
import http from 'node:http'
import { startServer, resolvePort, type ServerHandle } from '../server/index'

/**
 * 启动失败的用例。和 serverShutdown.test.ts 一样，这里只碰内存库，
 * 仓库根目录那份 sg.db 不能动。
 */
let handle: ServerHandle | null = null
let errSpy: ReturnType<typeof vi.spyOn> | null = null

afterEach(async () => {
  if (handle) await handle.close()
  handle = null
  errSpy?.mockRestore()
  errSpy = null
})

describe('PORT 解析', () => {
  it('合法端口原样通过', () => {
    expect(resolvePort('3000')).toBe(3000)
    expect(resolvePort('1')).toBe(1)
    expect(resolvePort('65535')).toBe(65535)
  })

  it('没给时回落到默认端口', () => {
    expect(resolvePort(undefined)).toBe(3000)
    expect(resolvePort(undefined, 8080)).toBe(8080)
  })

  it('垃圾输入回落到默认端口，不把 NaN 传给 listen', () => {
    for (const bad of ['abc', '', '  ', 'NaN', '3.5', '-1', '0', '65536', '99999999']) {
      expect(resolvePort(bad)).toBe(3000)
    }
  })
})

describe('启动失败', () => {
  it('端口被占时返回错误，并且不把已建的定时器与库留在进程里', async () => {
    errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    // 没接住的 rejection 会让这条用例红，不必自己判断进程有没有崩
    const unhandled: unknown[] = []
    const onUnhandled = (err: unknown): void => { unhandled.push(err) }
    process.on('unhandledRejection', onUnhandled)

    handle = await startServer(0, ':memory:')
    const port = handle.port

    try {
      // 第一次调用已经把 socket 绑在 port 上，这一次 listen 必然撞车。
      // 旧实现里没有 'error' 监听：httpServer 直接抛出未捕获异常，
      // 这个 Promise 永远不落地，Store / 两个 setInterval 也一起漏掉
      await expect(startServer(port, ':memory:')).rejects.toThrow()
    } finally {
      process.off('unhandledRejection', onUnhandled)
    }

    expect(unhandled).toEqual([])

    // 失败的那一次没有留下监听：占着端口的那一个关掉之后，同一个端口能立刻再用
    const first = handle
    handle = null
    await first.close()

    handle = await startServer(port, ':memory:')
    expect(handle.port).toBe(port)
  })

  it('Store 构造失败时不建 http/ws 资源 —— 半初始化状态不该漏出去', async () => {
    errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    // 磁盘路径不可写时 new Store 会抛。它原来排在 httpServer 之后，
    // 那次抛掷底下已经挂着一个 http server 和它的 ws 监听，
    // 而回收它们的 try/catch 只包着 listen —— 资源就漏在那里
    const createServer = vi.spyOn(http, 'createServer')
    try {
      await expect(startServer(0, '/nonexistent-dir-xyz/sg.db')).rejects.toThrow()
      expect(createServer).not.toHaveBeenCalled()
    } finally {
      createServer.mockRestore()
    }
  })
})
