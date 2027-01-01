(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $f0 (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    local.get $p1
    i32.add)
  (func $f1 (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    local.get $p1
    i32.sub)
  (func $f2 (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    local.get $p1
    i32.mul)
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    local.get $p1
    local.get $p1
    i32.const 3
    i32.rem_u
    call_indirect $T0 (type $t0))
  (table $T0 3 funcref)
  (export "run" (func $run))
  (elem $e0 (i32.const 0) func $f0 $f1 $f2))
