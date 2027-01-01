(module
  (type $t0 (func (param i32 i32) (result i32)))
  (import "env" "scale" (func $env.scale (type $t0)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    local.get $p1
    i32.const 101
    i32.rem_u
    call $env.scale)
  (export "run" (func $run)))
