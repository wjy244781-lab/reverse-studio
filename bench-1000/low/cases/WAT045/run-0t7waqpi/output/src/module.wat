(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    local.get $p1
    i32.add
    i32.const 7
    i32.rem_u
    i32.load8_u)
  (memory $memory 1 3)
  (export "memory" (memory $memory))
  (export "run" (func $run))
  (data $d0 (i32.const 0) "\08\06\08\06\08\04\00"))
