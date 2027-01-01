(module
  (type $t0 (func (param i32 i32) (result i32 i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32 i32)
    local.get $p0
    i32.const 1
    i32.and
    memory.grow
    memory.size)
  (memory $memory 1 3)
  (export "memory" (memory $memory))
  (export "run" (func $run)))
