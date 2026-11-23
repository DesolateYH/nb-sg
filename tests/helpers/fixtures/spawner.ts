// spawnScript 测试夹具：起一个继承 stdio 且永不退出的孙进程，然后自己也挂住。
// 只 SIGKILL 直接子进程时，孙进程仍握着 stdout 写端，'close' 不会触发。
import { spawn } from 'node:child_process'
spawn(process.execPath, ['-e', 'setInterval(()=>{},1000)'], { stdio: 'inherit' })
setInterval(() => {}, 1000)
