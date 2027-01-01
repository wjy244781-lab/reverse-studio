(module
  (type $t0 (func (param i32) (result i32)))
  (type $t1 (func (param i32 i32) (result i32)))
  (func $f0 (type $t0) (param $p0 i32) (result i32)
    local.get $p0
    i32.eqz
    if $I0 (result i32)
      i32.const 1
    else
      local.get $p0
      local.get $p0
      i32.const 1
      i32.sub
      call $f0
      i32.mul
    end)
  (func $run (type $t1) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    i32.const 13
    i32.rem_u
    call $f0)
  (export "run" (func $run)))
