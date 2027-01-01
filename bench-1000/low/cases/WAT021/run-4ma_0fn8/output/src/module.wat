(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    (local $l2 i32)
    local.get $p0
    i32.const 0
    i32.lt_s
    if $I0
      i32.const 1
      local.set $l2
      i32.const 0
      local.get $p0
      i32.sub
      local.set $p0
    end
    loop $L1
      local.get $l2
      i32.const 1
      i32.add
      local.set $l2
      local.get $p0
      i32.const 10
      i32.div_u
      local.tee $p0
      br_if $L1
    end
    local.get $l2)
  (export "run" (func $run)))
