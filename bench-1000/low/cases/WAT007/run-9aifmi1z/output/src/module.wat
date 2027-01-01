(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    local.get $p1
    i32.const 4
    i32.mul
    i32.shr_u
    i32.const 15
    i32.and)
  (export "run" (func $run)))
