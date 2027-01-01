(module
  (type $t0 (func (param i32 i32) (result i32 i32 i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32 i32 i32)
    local.get $p0
    i32.const 3600
    i32.div_u
    local.get $p0
    i32.const 60
    i32.div_u
    i32.const 60
    i32.rem_u
    local.get $p0
    i32.const 60
    i32.rem_u)
  (export "run" (func $run)))
