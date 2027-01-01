(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    i32.const 28
    local.get $p0
    i32.const 4
    i32.rem_s
    i32.eqz
    local.get $p0
    i32.const 100
    i32.rem_s
    i32.const 0
    i32.ne
    local.get $p0
    i32.const 400
    i32.rem_s
    i32.eqz
    i32.or
    i32.and
    i32.add)
  (export "run" (func $run)))
