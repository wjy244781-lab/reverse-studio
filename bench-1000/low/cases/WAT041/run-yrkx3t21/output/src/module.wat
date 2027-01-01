(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    i32.const 0
    local.get $p0
    i32.store16 offset=1 align=1
    i32.const 0
    i32.load8_u offset=1
    i32.const 8
    i32.shl
    i32.const 0
    i32.load8_u offset=2
    i32.or)
  (memory $memory 1 3)
  (export "memory" (memory $memory))
  (export "run" (func $run)))
