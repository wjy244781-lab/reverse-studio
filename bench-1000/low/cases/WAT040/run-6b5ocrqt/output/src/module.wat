(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    i32.const 0
    local.get $p0
    local.get $p1
    i32.const 31
    i32.and
    memory.fill
    i32.const 0
    i32.load)
  (memory $memory 1 3)
  (export "memory" (memory $memory))
  (export "run" (func $run)))
