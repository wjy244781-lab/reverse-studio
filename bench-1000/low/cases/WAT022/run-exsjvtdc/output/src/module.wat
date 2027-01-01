(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    (local $l2 i32) (local $l3 i32)
    loop $L0
      local.get $p0
      i32.const 10
      i32.rem_u
      local.get $p1
      i32.const 10
      i32.rem_u
      i32.add
      local.get $l2
      i32.add
      i32.const 9
      i32.gt_u
      local.tee $l2
      local.get $l3
      i32.add
      local.set $l3
      local.get $p0
      i32.const 10
      i32.div_u
      local.tee $p0
      local.get $p1
      i32.const 10
      i32.div_u
      local.tee $p1
      i32.or
      br_if $L0
    end
    local.get $l3)
  (export "run" (func $run)))
