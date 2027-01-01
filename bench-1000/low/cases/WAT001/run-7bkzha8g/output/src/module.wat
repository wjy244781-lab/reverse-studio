(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    (local $l2 i32)
    local.get $p0
    local.get $p1
    i32.sub
    local.tee $l2
    i32.const 0
    local.get $l2
    i32.sub
    local.get $l2
    i32.const 0
    i32.ge_s
    select)
  (export "run" (func $run)))
