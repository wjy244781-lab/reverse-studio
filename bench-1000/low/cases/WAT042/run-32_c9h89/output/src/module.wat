(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    (local $l2 i32) (local $l3 i32)
    loop $L0
      local.get $p0
      local.get $l3
      i32.mul
      local.get $l2
      i32.load8_s
      i32.add
      local.set $l3
      local.get $l2
      i32.const 1
      i32.add
      local.tee $l2
      i32.const 4
      i32.lt_u
      br_if $L0
    end
    local.get $l3)
  (memory $memory 1 3)
  (export "memory" (memory $memory))
  (export "run" (func $run))
  (data $d0 (i32.const 0) "\02\fc\03\07"))
