(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    i32.const 0
    local.get $p0
    i32.const 15
    i32.and
    i32.const 1
    memory.init $d0
    i32.const 0
    i32.load8_u)
  (memory $memory 1 3)
  (export "memory" (memory $memory))
  (export "run" (func $run))
  (data $d0 "0123456789ABCDEF"))
