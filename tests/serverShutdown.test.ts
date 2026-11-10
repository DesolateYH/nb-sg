import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import WebSocket from 'ws'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { startServer, type ServerHandle } from '../server/index'
import { Store } from '../server/persistence'
import { CLOSE_SERVER_CLOSING } from '../shared/protocol'
import type { ProfileRepository } from '../server/domain/profileRepository'
import type { SavedProfile } from '../shared/domain/player/profile'

/** 写盘永远失败的仓储。持续失败的停机结果只有注入故障才验得出 */
class BrokenRepo implements ProfileRepository {
  load(): SavedProfile | null {
    return null
  }

  save(_token: string, _profile: SavedProfile): void {
    throw new Error('模拟磁盘不可写')
  }
}

/**
 * 写一条要**同步阻塞**这么久才失败的仓储 —— 模拟库被别的写者占着、
 * 每条 save 都要等满 SQLite 的 busy 超时那种情况。
 *
 * 用忙等而不是 await：真实的 `Store.save` 是同步调用，停机流程没有任何
 * 机会在它中途插进去，而这正是被测的那件事。
 */
class StallingRepo implements ProfileRepository {
  constructor(private readonly stallMs: number) {}

  load(): SavedProfile | null {
    return null
  }

  save(_token: string, _profile: SavedProfile): void {
    const until = Date.now() + this.stallMs
    while (Date.now() < until) { /* 同步阻塞 */ }
    throw new Error('模拟库被占住')
  }
}

let handle: ServerHandle | null = null
const sockets: WebSocket[] = []
const tmpDirs: string[] = []
let errSpy: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(async () => {
  for (const s of sockets) s.close()
  sockets.length = 0
  if (handle) await handle.close()
  handle = null
  // 存档测试一律用临时库，仓库根目录那份 sg.db 不能碰
  for (const dir of tmpDirs) rmSync(dir, { recursive: true, force: true })
  tmpDirs.length = 0
  errSpy.mockRestore()
})

/** 一个只属于这条测试的临时库路径 */
function tmpDbPath(): string {
  const dir = mkdtempSync(path.join(tmpdir(), 'nb-sg-shutdown-'))
  tmpDirs.push(dir)
  return path.join(dir, 'sg.db')
}

function joinAndWait(port: number, nickname: string, token?: string): Promise<{
  ws: WebSocket
  playerId: string
  token: string
}> {
  const ws = new WebSocket(`ws://127.0.0.1:${port}`)
  sockets.push(ws)
  return new Promise((res, rej) => {
    const timer = setTimeout(() => rej(new Error('等待 welcome 超时')), 3000)
    ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname, cls: 'jianshi', token })))
    ws.on('message', (d) => {
      const m = JSON.parse(d.toString()) as { t: string; playerId: string; token: string }
      if (m.t !== 'welcome') return
      clearTimeout(timer)
      res({ ws, playerId: m.playerId, token: m.token })
    })
    ws.on('error', rej)
  })
}

describe('幂等停机', () => {
  it('重复 close() 不会出现二次关库错误', async () => {
    handle = await startServer(0, tmpDbPath())
    const first = await handle.close()
    const second = await handle.close()
    expect(first.ok).toBe(true)
    // 第二次真的再跑一遍会撞上「The database connection is not open」
    expect(second).toEqual(first)
  })

  it('并发的两次 close() 也只跑一条流程', async () => {
    handle = await startServer(0, tmpDbPath())
    const [a, b] = await Promise.all([handle.close(), handle.close()])
    expect(a).toEqual(b)
    expect(a.ok).toBe(true)
  })

  it('在线玩家的存档在停机时落盘，之后重开服能读回来', async () => {
    const db = tmpDbPath()
    handle = await startServer(0, db)
    const a = await joinAndWait(handle.port, '赵子龙')
    const p = handle.room.players.get(a.playerId)!
    p.level = 5
    p.wuzhu = 888
    p.visited = ['cun', 'xigu2']
    p.bounty = { id: 'zhuyeqing', killed: 2 }

    const res = await handle.close()
    handle = null
    expect(res).toEqual({ ok: true, unsaved: 0 })
    expect(existsSync(db)).toBe(true)

    const store = new Store(db)
    const saved = store.load(a.token)!
    expect(saved.level).toBe(5)
    expect(saved.wuzhu).toBe(888)
    expect(saved.visited).toEqual(['cun', 'xigu2'])
    expect(saved.bounty).toEqual({ id: 'zhuyeqing', killed: 2 })
    store.close()
  })

  it('持续保存失败时返回失败结果与未保存条数', async () => {
    handle = await startServer(0, tmpDbPath(), {
      repo: new BrokenRepo(),
      // 截止时间压到一轮：真实默认值是 7 秒，测试不必真等那么久
      saveDeadlineMs: 1,
    })
    const a = await joinAndWait(handle.port, '赵子龙')
    handle.room.markDirty(a.playerId)

    const res = await handle.close()
    handle = null
    expect(res.ok).toBe(false)
    expect(res.unsaved).toBe(1)
  })

  it('重试等待不越过剩余保存期限', async () => {
    handle = await startServer(0, ':memory:', {
      repo: new BrokenRepo(),
      saveDeadlineMs: 40,
    })
    await joinAndWait(handle.port, '赵子龙')

    const started = Date.now()
    const result = await handle.close()
    handle = null

    expect(result).toEqual({ ok: false, unsaved: 1 })
    // 快速失败没有无法中断的同步阻塞，40ms 期限不应额外睡满 500ms。
    expect(Date.now() - started).toBeLessThan(300)
  })

  it('停机时给客户端发 CLOSE_SERVER_CLOSING —— 界面才说得上「服务器正在重启」', async () => {
    handle = await startServer(0, ':memory:')
    const { ws } = await joinAndWait(handle.port, '赵子龙')

    const closing = handle.close()
    const codePromise = new Promise<number>((resolve) => {
      ws.on('close', (code) => resolve(code))
    })
    const result = await closing
    handle = null
    expect(result.ok).toBe(true)
    // 直接 terminate() 的话客户端只拿到 1006（异常断开），
    // client/net/Connection.ts 的 CLOSE_SERVER_CLOSING 那一支就成了死代码：
    // 玩家看到的是泛泛的「连接已断开」，而不是「服务器正在重启，稍后自动接回」
    expect(await codePromise).toBe(CLOSE_SERVER_CLOSING)
  })

  it('等待保存重试期间已经停止接收新连接', async () => {
    handle = await startServer(0, ':memory:', {
      repo: new BrokenRepo(),
      saveDeadlineMs: 100,
    })
    await joinAndWait(handle.port, '赵子龙')

    const closing = handle.close()
    const late = new WebSocket(`ws://127.0.0.1:${handle.port}`)
    sockets.push(late)
    const outcome = await new Promise<'open' | 'refused'>((resolve) => {
      late.once('open', () => resolve('open'))
      late.once('error', () => resolve('refused'))
    })
    const result = await closing
    handle = null

    expect(result).toEqual({ ok: false, unsaved: 1 })
    expect(outcome).toBe('refused')
  })

  it('库被占住时整个停机仍压在截止时间附近 —— 超了就会被 SIGKILL，一条都存不上', async () => {
    // 每条 save 同步卡 300ms 才失败。四个人在线：
    // 没有「停机只收档」与 flush 预算这两条时，removePlayer 会先逐个写一遍
    // （4 × 300ms），flush 再不看期限写一遍（又 4 × 300ms），合计 2.4 秒 ——
    // 换成线上默认的 5 秒 busy 超时与满房 20 人就是 200 秒，
    // 而部署那边的宽限期只有 10 秒，超了就是 SIGKILL，待保存的一条都存不上
    handle = await startServer(0, tmpDbPath(), {
      repo: new StallingRepo(300),
      saveDeadlineMs: 400,
    })
    for (const name of ['甲', '乙', '丙', '丁']) {
      const c = await joinAndWait(handle.port, name)
      handle.room.markDirty(c.playerId)
    }

    const t0 = Date.now()
    const res = await handle.close()
    const elapsed = Date.now() - t0
    handle = null

    // 已经开始的那一条同步调用没法中途放弃，所以允许超出一个 300ms 的卡顿；
    // 但绝不该是「每条都写、还写两遍」的 2.4 秒
    expect(elapsed).toBeLessThan(1200)
    // 库始终不可写，所以一定有没存上的，而且要如实报出来
    expect(res.ok).toBe(false)
    expect(res.unsaved).toBeGreaterThan(0)
  })

  it('截止时间内会反复重试 —— 中途磁盘恢复就还能存上', async () => {
    const repo = new BrokenRepo()
    handle = await startServer(0, tmpDbPath(), { repo, saveDeadlineMs: 3000 })
    await joinAndWait(handle.port, '赵子龙')

    // 第一轮必然失败；停机流程等 500ms 再试，这期间把磁盘修好
    setTimeout(() => {
      const rows = new Map<string, SavedProfile>()
      repo.save = (token: string, profile: SavedProfile) => {
        rows.set(token, profile)
      }
    }, 100)

    const res = await handle.close()
    handle = null
    expect(res).toEqual({ ok: true, unsaved: 0 })
  })
})
