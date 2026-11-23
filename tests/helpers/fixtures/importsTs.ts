// 扩展名缺省的 .ts 导入：只有 tsx loader 在场才解析得到。
import { MARK } from './dep'
process.stdout.write(MARK)
