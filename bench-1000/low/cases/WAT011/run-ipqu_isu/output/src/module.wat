(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    (local $l2 i32) (local $l3 i32)
    loop $L0
      local.get $l3
      local.get $p0
      i32.const 1
      i32.and
      local.get $l2
      i32.shl
      i32.or
      local.get $p1
      i32.const 1
      i32.and
      local.get $l2
      i32.const 1
      i32.add
      i32.shl
      i32.or
      local.set $l3
      local.get $p0
      i32.const 1
      i32.shr_u
      local.set $p0
      local.get $p1
      i32.const 1
      i32.shr_u
      local.set $p1
      local.get $l2
      i32.const 2
      i32.add
      local.tee $l2
      i32.const 32
      i32.lt_u
      br_if $L0
    end
    local.get $l3)
  (export "run" (func $run)))
