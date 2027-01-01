(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $f0 (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p1
    local.get $p0
    i32.gt_u
    if $I0
      i32.const 0
      return
    end
    local.get $p1
    i32.eqz
    local.get $p0
    local.get $p1
    i32.eq
    i32.or
    if $I1
      i32.const 1
      return
    end
    local.get $p0
    i32.const 1
    i32.sub
    local.tee $p0
    local.get $p1
    call $f0
    local.get $p0
    local.get $p1
    i32.const 1
    i32.sub
    call $f0
    i32.add)
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    i32.const 11
    i32.rem_u
    local.get $p1
    i32.const 11
    i32.rem_u
    call $f0)
  (export "run" (func $run)))
