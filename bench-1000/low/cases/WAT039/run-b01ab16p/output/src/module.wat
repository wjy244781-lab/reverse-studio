(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    i32.const 0
    local.get $p0
    i32.store
    i32.const 4
    local.get $p1
    i32.store
    i32.const 2
    i32.const 0
    i32.const 8
    memory.copy
    i32.const 3
    i32.load align=1)
  (memory $memory 1 3)
  (export "memory" (memory $memory))
  (export "run" (func $run)))
