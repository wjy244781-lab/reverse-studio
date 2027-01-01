(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    (local $l2 i32) (local $l3 i32)
    local.get $p0
    i32.const 15
    i32.and
    i32.const 2
    i32.shl
    local.tee $l2
    local.get $l2
    i32.load
    i32.const 1
    i32.add
    local.tee $l3
    i32.store
    local.get $l3)
  (memory $memory 1 3)
  (export "memory" (memory $memory))
  (export "run" (func $run)))
