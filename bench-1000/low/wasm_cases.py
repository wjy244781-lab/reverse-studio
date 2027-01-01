"""Handwritten WASM kernels. Each callable takes two signed 32-bit inputs."""

examples = []
MEM = '(memory (export "memory") 1 3)'


def case(title, body, result="i32", declarations=""):
    text = f"""(module
  {declarations}
  (func (export "run") (param $x i32) (param $y i32) (result {result})
    {body.strip()}
  )
)"""
    examples.append((title, text))


case(
    "整数 · 有符号坐标差的绝对值",
    """
    (local $d i32)
    local.get $x local.get $y i32.sub local.tee $d
    i32.const 0 local.get $d i32.sub
    local.get $d i32.const 0 i32.ge_s select""",
)
case(
    "整数 · 道路限速区间裁剪",
    """
    local.get $x i32.const 0 i32.lt_s
    if (result i32) i32.const 0
    else
        local.get $x i32.const 120 i32.gt_s
        if (result i32) i32.const 120 else local.get $x end
    end""",
)
case(
    "整数 · 秒数向下取整到整分钟",
    """
    local.get $x i32.const 60 i32.div_s
    local.get $x i32.const 60 i32.rem_s i32.const 0 i32.lt_s i32.sub""",
)
case(
    "图像 · RGB565 像素打包",
    """
    local.get $x i32.const 31 i32.and i32.const 11 i32.shl
    local.get $y i32.const 63 i32.and i32.const 5 i32.shl i32.or
    local.get $x local.get $y i32.add i32.const 31 i32.and i32.or""",
)
case(
    "集合 · 两份座位表的对称差人数",
    """
    local.get $x local.get $y i32.xor i32.popcnt""",
)
case(
    "音频 · 双声道有符号样本混合",
    """
    local.get $x i32.extend16_s local.get $y i32.extend16_s i32.add
    i32.const 2 i32.div_s""",
)
case(
    "数据格式 · 按偏移提取半字节",
    """
    local.get $x local.get $y i32.const 4 i32.mul i32.shr_u i32.const 15 i32.and""",
)
case(
    "排班 · 掩码中首尾占用时段",
    """
    local.get $x i32.ctz i32.const 31 local.get $x i32.clz i32.sub""",
    "i32 i32",
)
case(
    "分类 · 三路有符号排序比较器",
    """
    local.get $x local.get $y i32.gt_s local.get $x local.get $y i32.lt_s i32.sub""",
)
case(
    "分配 · 向上取整到二次幂容量",
    """
    local.get $x i32.const 1 i32.le_s
    if (result i32) i32.const 1
    else
        i32.const 1 i32.const 32 local.get $x i32.const 1 i32.sub i32.clz i32.sub i32.shl
    end""",
)
case(
    "网格 · 二维坐标交织索引",
    """
    (local $pos i32) (local $z i32)
    loop $bits
        local.get $z local.get $x i32.const 1 i32.and local.get $pos i32.shl i32.or
        local.get $y i32.const 1 i32.and local.get $pos i32.const 1 i32.add i32.shl i32.or local.set $z
        local.get $x i32.const 1 i32.shr_u local.set $x
        local.get $y i32.const 1 i32.shr_u local.set $y
        local.get $pos i32.const 2 i32.add local.tee $pos i32.const 32 i32.lt_u br_if $bits
    end
    local.get $z""",
)
case("排班 · 32 天循环偏移", "local.get $x local.get $y i32.rotl")

case(
    "循环 · 阶梯座位总数",
    """
    (local $total i32)
    local.get $x i32.const 255 i32.and local.set $x
    block $end loop $L
        local.get $x i32.eqz br_if $end
        local.get $total local.get $x i32.add local.set $total
        local.get $x i32.const 1 i32.sub local.set $x
        br $L
    end end local.get $total""",
)
case(
    "递归 · 排列数阶乘",
    "local.get $x i32.const 13 i32.rem_u call $factorial",
    declarations="""(func $factorial (param $n i32) (result i32)
      local.get $n i32.eqz
      if (result i32) i32.const 1
      else local.get $n local.get $n i32.const 1 i32.sub call $factorial i32.mul end)""",
)
case(
    "递推 · 斐波那契滚动状态",
    """
    (local $a i32) (local $b i32) (local $next i32)
    local.get $x i32.const 46 i32.rem_u local.set $x
    i32.const 1 local.set $b
    block $end loop $step
        local.get $x i32.eqz br_if $end
        local.get $a local.get $b i32.add local.set $next
        local.get $b local.set $a local.get $next local.set $b
        local.get $x i32.const 1 i32.sub local.set $x br $step
    end end local.get $a""",
)
case(
    "组合计数 · 递归计算杨辉三角",
    """
    local.get $x i32.const 11 i32.rem_u local.get $y i32.const 11 i32.rem_u call $choose""",
    declarations="""(func $choose (param $n i32) (param $k i32) (result i32)
      local.get $k local.get $n i32.gt_u if i32.const 0 return end
      local.get $k i32.eqz local.get $n local.get $k i32.eq i32.or if i32.const 1 return end
      local.get $n i32.const 1 i32.sub local.tee $n local.get $k call $choose
      local.get $n local.get $k i32.const 1 i32.sub call $choose i32.add)""",
)
case(
    "路径 · 逐步走向目标并限制步数",
    """
    (local $left i32) i32.const 12 local.set $left
    block $done loop $step
        local.get $x local.get $y i32.eq br_if $done
        local.get $x i32.const 1 i32.const -1 local.get $x local.get $y i32.lt_s select i32.add local.set $x
        local.get $left i32.const 1 i32.sub local.tee $left br_if $step
    end end local.get $x""",
)
case(
    "日历 · 闰年及二月天数",
    """
    i32.const 28 local.get $x i32.const 4 i32.rem_s i32.eqz
    local.get $x i32.const 100 i32.rem_s i32.const 0 i32.ne
    local.get $x i32.const 400 i32.rem_s i32.eqz i32.or i32.and i32.add""",
)
case(
    "十进制 · 数位累加",
    """
    (local $sum i32)
    loop $digits
        local.get $sum local.get $x i32.const 10 i32.rem_u i32.add local.set $sum
        local.get $x i32.const 10 i32.div_u local.tee $x br_if $digits
    end local.get $sum""",
)
case(
    "十进制 · 反向读数的 64 位输出",
    """
    (local $v i64)
    loop $digits
        local.get $v i64.const 10 i64.mul local.get $x i32.const 10 i32.rem_u i64.extend_i32_u i64.add local.set $v
        local.get $x i32.const 10 i32.div_u local.tee $x br_if $digits
    end local.get $v""",
    "i64",
)
case(
    "排版 · 带符号整数的字段宽度",
    """
    (local $width i32)
    local.get $x i32.const 0 i32.lt_s if
        i32.const 1 local.set $width i32.const 0 local.get $x i32.sub local.set $x
    end
    loop $L
        local.get $width i32.const 1 i32.add local.set $width
        local.get $x i32.const 10 i32.div_u local.tee $x br_if $L
    end local.get $width""",
)
case(
    "十进制 · 逐列进位次数",
    """
    (local $carry i32) (local $count i32)
    loop $L
        local.get $x i32.const 10 i32.rem_u local.get $y i32.const 10 i32.rem_u i32.add
        local.get $carry i32.add i32.const 9 i32.gt_u local.tee $carry
        local.get $count i32.add local.set $count
        local.get $x i32.const 10 i32.div_u local.tee $x
        local.get $y i32.const 10 i32.div_u local.tee $y i32.or br_if $L
    end local.get $count""",
)
case(
    "二分搜索 · 整数平方根",
    """
    (local $lo i32) (local $hi i32) (local $m i32)
    i32.const 65536 local.set $hi
    block $done loop $L
        local.get $hi local.get $lo i32.sub i32.const 1 i32.le_u br_if $done
        local.get $hi local.get $lo i32.add i32.const 1 i32.shr_u local.tee $m
        local.get $m i32.mul local.get $x i32.le_u
        if local.get $m local.set $lo else local.get $m local.set $hi end br $L
    end end local.get $lo""",
)
case(
    "调度 · 闭区间内整周数",
    """
    local.get $y local.get $x i32.lt_s if i32.const 0 return end
    local.get $y i64.extend_i32_s local.get $x i64.extend_i32_s i64.sub
    i64.const 1 i64.add i64.const 7 i64.div_u i32.wrap_i64""",
)

case(
    "浮点 · 二维欧氏距离",
    """
    local.get $x f64.convert_i32_s local.get $x f64.convert_i32_s f64.mul
    local.get $y f64.convert_i32_s local.get $y f64.convert_i32_s f64.mul f64.add f64.sqrt""",
    "f64",
)
case(
    "温度 · 华氏转换摄氏",
    """
    local.get $x f64.convert_i32_s f64.const 32 f64.sub f64.const 5 f64.mul f64.const 9 f64.div""",
    "f64",
)
case(
    "信号 · 单精度指数平滑",
    """
    global.get $prev f32.const 0.75 f32.mul local.get $x f32.convert_i32_s
    f32.const 0.25 f32.mul f32.add global.set $prev global.get $prev""",
    "f32",
    '(global $prev (export "state") (mut f32) (f32.const 0))',
)
case(
    "统计 · 正负数值的几何平均幅度",
    """
    local.get $x f64.convert_i32_s local.get $y f64.convert_i32_s f64.mul f64.abs f64.sqrt""",
    "f64",
)
case(
    "财务 · 半单位向偶数舍入",
    """
    local.get $x f64.convert_i32_s f64.const 2 f64.div f64.nearest i32.trunc_f64_s""",
)
case(
    "颜色 · 归一化并限制亮度范围",
    """
    local.get $x f32.convert_i32_s f32.const 255 f32.div f32.const 0 f32.max f32.const 1 f32.min""",
    "f32",
)

case(
    "定点数 · Q16 乘积及算术移位",
    """
    local.get $x i64.extend_i32_s local.get $y i64.extend_i32_s i64.mul
    i64.const 16 i64.shr_s""",
    "i64",
)
case(
    "时间戳 · 秒和毫秒合成宽整数",
    """
    local.get $x i64.extend_i32_s i64.const 1000 i64.mul
    local.get $y i64.extend_i32_u i64.const 1000 i64.rem_u i64.add""",
    "i64",
)
case(
    "多值 · 无符号除法同时返回商和余数",
    """
    local.get $y i32.eqz if i32.const 1 local.set $y end
    local.get $x local.get $y i32.div_u local.get $x local.get $y i32.rem_u""",
    "i32 i32",
)
case(
    "数学 · 绝对值带符号复制及负零",
    """
    local.get $x f64.convert_i32_s local.get $y f64.convert_i32_s f64.copysign""",
    "f64",
)
case(
    "浮点表示 · 读取单精度指数",
    """
    local.get $x f32.convert_i32_s i32.reinterpret_f32 i32.const 23 i32.shr_u
    i32.const 255 i32.and i32.const 127 i32.sub""",
)
case(
    "多值 · 时分秒拆分",
    """
    local.get $x i32.const 3600 i32.div_u
    local.get $x i32.const 60 i32.div_u i32.const 60 i32.rem_u
    local.get $x i32.const 60 i32.rem_u""",
    "i32 i32 i32",
)

case(
    "内存 · 16 桶在线直方图",
    """
    (local $index i32) (local $count i32)
    local.get $x i32.const 15 i32.and i32.const 2 i32.shl local.tee $index
    local.get $index i32.load i32.const 1 i32.add local.tee $count i32.store local.get $count""",
    declarations=MEM,
)
case(
    "内存 · 滑动窗口交换并返回被替换的旧值",
    """
    (local $previous i32)
    global.get $cursor i32.load local.set $previous
    global.get $cursor local.get $x i32.store
    global.get $cursor i32.const 4 i32.add i32.const 15 i32.and global.set $cursor
    local.get $previous""",
    declarations=MEM + ' (global $cursor (export "cursor") (mut i32) (i32.const 0))',
)
case(
    "内存 · 重叠区间向右平移",
    """
    i32.const 0 local.get $x i32.store i32.const 4 local.get $y i32.store
    i32.const 2 i32.const 0 i32.const 8 memory.copy
    i32.const 3 i32.load align=1""",
    declarations=MEM,
)
case(
    "内存 · 动态长度填色",
    """
    i32.const 0 local.get $x local.get $y i32.const 31 i32.and memory.fill
    i32.const 0 i32.load""",
    declarations=MEM,
)
case(
    "二进制数据 · 非对齐包中的大小端字节交换",
    """
    i32.const 0 local.get $x i32.store16 offset=1 align=1
    i32.const 0 i32.load8_u offset=1 i32.const 8 i32.shl
    i32.const 0 i32.load8_u offset=2 i32.or""",
    declarations=MEM,
)
case(
    "数据段 · 通过系数表求三次多项式",
    """
    (local $i i32) (local $acc i32)
    loop $term
        local.get $x local.get $acc i32.mul local.get $i i32.load8_s i32.add local.set $acc
        local.get $i i32.const 1 i32.add local.tee $i i32.const 4 i32.lt_u br_if $term
    end local.get $acc""",
    declarations=MEM + r' (data (i32.const 0) "\02\fc\03\07")',
)
case(
    "数据段 · 被动段按需载入字符",
    """
    i32.const 0 local.get $x i32.const 15 i32.and i32.const 1 memory.init $digits
    i32.const 0 i32.load8_u""",
    declarations=MEM + ' (data $digits "0123456789ABCDEF")',
)
case(
    "内存 · 页数增长和上限返回值",
    """
    local.get $x i32.const 1 i32.and memory.grow memory.size""",
    "i32 i32",
    MEM,
)
case(
    "查表 · 七日排班查工时",
    """
    local.get $x local.get $y i32.add i32.const 7 i32.rem_u i32.load8_u""",
    declarations=MEM + r' (data (i32.const 0) "\08\06\08\06\08\04\00")',
)
case(
    "排序 · 八个字节原地插入排序并取中间值",
    """
    (local $i i32) (local $j i32) (local $v i32)
    i32.const 0 local.get $x i32.store i32.const 4 local.get $y i32.store
    i32.const 1 local.set $i
    loop $outer
        local.get $i local.tee $j i32.load8_u local.set $v
        block $stop loop $shift
            local.get $j i32.eqz br_if $stop
            local.get $j i32.const 1 i32.sub i32.load8_u local.get $v i32.le_u br_if $stop
            local.get $j local.get $j i32.const 1 i32.sub local.tee $j i32.load8_u i32.store8
            br $shift
        end end
        local.get $j local.get $v i32.store8
        local.get $i i32.const 1 i32.add local.tee $i i32.const 8 i32.lt_u br_if $outer
    end
    i32.const 3 i32.load8_u i32.const 4 i32.load8_u i32.add i32.const 1 i32.shr_u""",
    declarations=MEM,
)
case(
    "统计 · 分块前缀和的索引查询",
    """
    (local $i i32) (local $sum i32)
    i32.const 0 local.get $x i32.store
    loop $sum_next
        local.get $i i32.const 2 i32.shl
        local.get $i i32.load8_u local.get $sum i32.add local.tee $sum i32.store offset=16
        local.get $i i32.const 1 i32.add local.tee $i i32.const 4 i32.lt_u br_if $sum_next
    end local.get $y i32.const 3 i32.and i32.const 2 i32.shl i32.load offset=16""",
    declarations=MEM,
)
case(
    "文本 · 字符串中首个目标字符的位置",
    """
    (local $i i32)
    local.get $x i32.const 7 i32.and i32.const 97 i32.add local.set $x
    loop $find
        local.get $i i32.load8_u local.get $x i32.eq if local.get $i return end
        local.get $i i32.const 1 i32.add local.tee $i i32.const 8 i32.lt_u br_if $find
    end i32.const -1""",
    declarations=MEM + ' (data (i32.const 0) "accdfaba")',
)

case(
    "全局状态 · 账户收支逐笔结算",
    """
    global.get $balance local.get $x i64.extend_i32_s i64.add local.get $y i64.extend_i32_s
    i64.sub global.set $balance global.get $balance""",
    "i64",
    '(global $balance (export "balance") (mut i64) (i64.const 50))',
)
case(
    "初始化 · 启动函数写入固定转换基准",
    """
    i32.const 0 i32.load local.get $x i32.add""",
    declarations=MEM
    + """
    (func $init i32.const 0 i32.const 273 i32.store) (start $init)""",
)
case(
    "间接调用 · 表驱动加减乘运算符",
    """
    local.get $x local.get $y local.get $y i32.const 3 i32.rem_u call_indirect (type $binary)""",
    declarations="""(type $binary (func (param i32 i32) (result i32)))
    (func $plus (type $binary) local.get 0 local.get 1 i32.add)
    (func $minus (type $binary) local.get 0 local.get 1 i32.sub)
    (func $times (type $binary) local.get 0 local.get 1 i32.mul)
    (table 3 funcref) (elem (i32.const 0) $plus $minus $times)""",
)
case(
    "跳转表 · 工时加班档位",
    """
    block $other block $night block $late block $normal
        local.get $y br_table $normal $late $night $other
    end local.get $x return
    end local.get $x i32.const 3 i32.mul i32.const 2 i32.div_s return
    end local.get $x i32.const 2 i32.mul return
    end i32.const -1""",
)
case(
    "多值 · 区间端点排序",
    """
    local.get $x local.get $y i32.gt_s
    if (result i32 i32) local.get $y local.get $x else local.get $x local.get $y end""",
    "i32 i32",
)
case(
    "SIMD · 四通道叠加亮度并提取像素",
    """
    local.get $x i32x4.splat v128.const i32x4 2 12 24 48 i32x4.add
    local.get $y i32x4.splat i32x4.sub i32x4.extract_lane 2""",
)
case(
    "SIMD · 双通道向量点积",
    """
    local.get $x i16x8.splat local.get $y i16x8.replace_lane 1
    v128.const i16x8 4 -3 0 0 0 0 0 0 i32x4.dot_i16x8_s i32x4.extract_lane 0""",
)
case(
    "相互递归 · 奇偶状态切换",
    """
    local.get $x i32.const 63 i32.and call $even""",
    declarations="""
    (func $odd (param i32)(result i32) local.get 0 i32.eqz
        if (result i32) i32.const 0 else local.get 0 i32.const 1 i32.sub call $even end)
    (func $even (param i32)(result i32) local.get 0 i32.eqz
        if (result i32) i32.const 1 else local.get 0 i32.const 1 i32.sub call $odd end)""",
)
case(
    "宿主导入 · 以 JavaScript 回调计算折扣",
    """
    local.get $x local.get $y i32.const 101 i32.rem_u call $discount""",
    declarations='(import "env" "scale" (func $discount (param i32 i32) (result i32)))',
)
case(
    "文本 · 统计两组小写字符的元音占比",
    """
    (local $i i32) (local $count i32)
    i32.const 0 local.get $x i32.store i32.const 4 local.get $y i32.store
    loop $scan
        local.get $count i32.const 1065233 local.get $i i32.load8_u i32.const 26 i32.rem_u
        i32.shr_u i32.const 1 i32.and i32.add local.set $count
        local.get $i i32.const 1 i32.add local.tee $i i32.const 8 i32.lt_u br_if $scan
    end local.get $count f64.convert_i32_u f64.const 8 f64.div""",
    "f64",
    MEM,
)
case(
    "引用类型 · 表中函数空值判断与动态分派",
    """
    (local $index i32)
    local.get $y i32.const 1 i32.and local.tee $index table.get 0 ref.is_null
    if (result i32) local.get $x
    else local.get $x local.get $index call_indirect (type $unary) end""",
    declarations="""(type $unary (func (param i32) (result i32)))
    (func $square (type $unary) local.get 0 local.get 0 i32.mul)
    (table 2 funcref) (elem (i32.const 0) $square)""",
)
case(
    "矩阵 · 三重循环计算 2 × 2 矩阵乘积并返回迹",
    """
    (local $i i32) (local $j i32) (local $k i32) (local $sum i32)
    i32.const 0 local.get $x i32.store i32.const 4 local.get $y i32.store
    loop $rows
        i32.const 0 local.set $j
        loop $cols
            i32.const 0 local.set $k i32.const 0 local.set $sum
            loop $dot
                local.get $sum
                local.get $i i32.const 2 i32.mul local.get $k i32.add i32.load8_s
                local.get $k i32.const 2 i32.mul local.get $j i32.add i32.load8_s offset=4
                i32.mul i32.add local.set $sum
                local.get $k i32.const 1 i32.add local.tee $k i32.const 2 i32.lt_u br_if $dot
            end
            local.get $i i32.const 2 i32.mul local.get $j i32.add i32.const 2 i32.shl
            local.get $sum i32.store offset=16
            local.get $j i32.const 1 i32.add local.tee $j i32.const 2 i32.lt_u br_if $cols
        end
        local.get $i i32.const 1 i32.add local.tee $i i32.const 2 i32.lt_u br_if $rows
    end i32.const 16 i32.load i32.const 28 i32.load i32.add""",
    declarations=MEM,
)
