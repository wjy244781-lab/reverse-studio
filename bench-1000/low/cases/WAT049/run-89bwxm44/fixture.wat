(module
  (global $balance (export "balance") (mut i64) (i64.const 50))
  (func (export "run") (param $x i32) (param $y i32) (result i64)
    global.get $balance local.get $x i64.extend_i32_s i64.add local.get $y i64.extend_i32_s
    i64.sub global.set $balance global.get $balance
  )
)
