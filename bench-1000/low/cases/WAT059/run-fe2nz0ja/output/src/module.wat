(module
  (type $t0 (func (param i32) (result i32)))
  (type $t1 (func (param i32 i32) (result i32)))
  (func $f0 (type $t0) (param $p0 i32) (result i32)
    local.get $p0
    local.get $p0
    i32.mul)
  (func $run (type $t1) (param $p0 i32) (param $p1 i32) (result i32)
    (local $l2 i32)
    local.get $p1
    i32.const 1
    i32.and
    local.tee $l2
    table.get $T0
    ref.is_null
    if $I0 (result i32)
      local.get $p0
    else
      local.get $p0
      local.get $l2
      call_indirect $T0 (type $t0)
    end)
  (table $T0 2 funcref)
  (export "run" (func $run))
  (elem $e0 (i32.const 0) func $f0))
