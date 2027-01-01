(module
  (type $t0 (func (param i32 i32) (result i64)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i64)
    (local $l2 i64)
    loop $L0
      local.get $l2
      i64.const 10
      i64.mul
      local.get $p0
      i32.const 10
      i32.rem_u
      i64.extend_i32_u
      i64.add
      local.set $l2
      local.get $p0
      i32.const 10
      i32.div_u
      local.tee $p0
      br_if $L0
    end
    local.get $l2)
  (export "run" (func $run)))
