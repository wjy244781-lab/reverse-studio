(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    i32.const 31
    i32.and
    i32.const 11
    i32.shl
    local.get $p1
    i32.const 63
    i32.and
    i32.const 5
    i32.shl
    i32.or
    local.get $p0
    local.get $p1
    i32.add
    i32.const 31
    i32.and
    i32.or)
  (export "run" (func $run)))
