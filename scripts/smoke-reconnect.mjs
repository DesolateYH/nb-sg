// 重连语义的端到端验收。
// Connection 类本身依赖 window/localStorage，跑不了 Node；这里验证的是
// 它所依赖的服务端契约：断线后带同一个 token 重连能拿回同一个角色，
// 且新连接的 seq 从 0 重新开始也能正常推进。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'

const DB = '/tmp/nb-sg-smoke-reconnect.db'
import { existsSync, unlinkSync } from 'node:fs'
for (const f of [DB, DB + '-wal', DB + '-shm']) if (existsSync(f)) unlinkSync(f)

let failures = 0
const check = (label, pass, detail) => {
  if (!pass) failures++
  console.log(`${pass ? '✅' : '❌'} ${label}${detail ? '  ' + detail : ''}`)
}

const h = await startServer(0, DB)

function connect(join) {
  const ws = new WebSocket(`ws://127.0.0.1:${h.port}`)
  const st = { ws, id: null, token: null, seq: 0, snaps: [] }
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', ...join })))
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString())
    if (m.t === 'welcome') { st.id = m.playerId; st.token = m.token }
    if (m.t === 'snapshot') st.snaps.push(m)
  })
  return st
}
/** 发一条命令（占一个子步），再空跑 ticks 个 tick 让它走完 */
async function move(st, x, y, ticks) {
  st.ws.send(JSON.stringify({
    t: 'input', inputs: [{ seq: st.seq++, cmd: { type: 'moveTo', x, y } }],
  }))
  for (let t = 0; t < ticks; t++) {
    const batch = []
    for (let i = 0; i < 3; i++) batch.push({ seq: st.seq++, cmd: null })
    st.ws.send(JSON.stringify({ t: 'input', inputs: batch }))
    await new Promise((r) => setTimeout(r, 50))
  }
}
const settle = () => new Promise((r) => setTimeout(r, 400))

// 第一次连接，跑一段路、攒点家当
let c = connect({ nickname: '赵子龙', cls: 'jianshi' })
await settle()
const token = c.token
const { grantExp } = await import('../server/combatResolve.ts')
grantExp(h.room, c.id, 120)
h.room.players.get(c.id).wuzhu = 333
h.room.markDirty(c.id)
const pc = h.room.players.get(c.id)
await move(c, pc.x + 300, pc.y, 20)
const firstId = c.id
const seqBefore = c.seq
// 服务端每 tick 只应用 3 条输入，最后一批发出去到读快照之间天然差一两个 tick
check('第一次连接正常推进', c.snaps.at(-1).ackSeq >= seqBefore - 9,
  `ackSeq=${c.snaps.at(-1).ackSeq} / 已发 ${seqBefore - 1}`)

// 模拟网络掉线
c.ws.terminate()
await settle()
check('掉线后服务端移除玩家', h.room.players.size === 0)

// 重连：带同一个 token，seq 从 0 重来（Connection.onWelcome 里会归零）
const r = connect({ nickname: '赵子龙', cls: 'jianshi', token })
await settle()
check('重连拿到新的会话 playerId', r.id !== firstId)
const rp = h.room.players.get(r.id)
check('重连后角色数据完整恢复', rp.level === 2 && rp.wuzhu === 333,
  `Lv.${rp.level} 五铢 ${rp.wuzhu}`)

const xBefore = rp.x
await move(r, rp.x + 300, rp.y, 20)
await settle()
check('重连后 seq 从 0 重新计数也能正常推进',
  h.room.players.get(r.id).x > xBefore + 100,
  `x ${xBefore.toFixed(0)} → ${h.room.players.get(r.id).x.toFixed(0)}，ackSeq=${r.snaps.at(-1).ackSeq}`)

r.ws.close()
await h.close()
for (const f of [DB, DB + '-wal', DB + '-shm']) if (existsSync(f)) unlinkSync(f)
console.log('---')
console.log(failures === 0 ? '全部通过' : `${failures} 项失败`)
process.exit(failures === 0 ? 0 : 1)
