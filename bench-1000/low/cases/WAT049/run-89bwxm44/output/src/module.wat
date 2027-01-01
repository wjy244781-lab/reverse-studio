(module
  (type $t0 (func (param i32 i32) (result i64)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i64)
    global.get $balance
    local.get $p0
    i64.extend_i32_s
    i64.add
    local.get $p1
    i64.extend_i32_s
    i64.sub
    global.set $balance
    global.get $balance)
  (global $balance (mut i64) (i64.const 50))
  (export "balance" (global $balance))
  (export "run" (func $run)))
