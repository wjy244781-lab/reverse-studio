(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    (local $l2 i32) (local $l3 i32)
    i32.const 0
    local.get $p0
    i32.store
    loop $L0
      local.get $l2
      i32.const 2
      i32.shl
      local.get $l2
      i32.load8_u
      local.get $l3
      i32.add
      local.tee $l3
      i32.store offset=16
      local.get $l2
      i32.const 1
      i32.add
      local.tee $l2
      i32.const 4
      i32.lt_u
      br_if $L0
    end
    local.get $p1
    i32.const 3
    i32.and
    i32.const 2
    i32.shl
    i32.load offset=16)
  (memory $memory 1 3)
  (export "memory" (memory $memory))
  (export "run" (func $run)))
