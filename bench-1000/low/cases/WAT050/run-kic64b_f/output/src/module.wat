(module
  (type $t0 (func))
  (type $t1 (func (param i32 i32) (result i32)))
  (func $f0 (type $t0)
    i32.const 0
    i32.const 273
    i32.store)
  (func $run (type $t1) (param $p0 i32) (param $p1 i32) (result i32)
    i32.const 0
    i32.load
    local.get $p0
    i32.add)
  (memory $memory 1 3)
  (export "memory" (memory $memory))
  (export "run" (func $run))
  (start $f0))
