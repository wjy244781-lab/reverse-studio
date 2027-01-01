(module
  (type $t0 (func (param i32 i32) (result i64)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i64)
    local.get $p0
    i64.extend_i32_s
    i64.const 1000
    i64.mul
    local.get $p1
    i64.extend_i32_u
    i64.const 1000
    i64.rem_u
    i64.add)
  (export "run" (func $run)))
