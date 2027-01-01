(module
  (type $t0 (func (param i32 i32) (result f64)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result f64)
    (local $l2 i32) (local $l3 i32)
    i32.const 0
    local.get $p0
    i32.store
    i32.const 4
    local.get $p1
    i32.store
    loop $L0
      local.get $l3
      i32.const 1065233
      local.get $l2
      i32.load8_u
      i32.const 26
      i32.rem_u
      i32.shr_u
      i32.const 1
      i32.and
      i32.add
      local.set $l3
      local.get $l2
      i32.const 1
      i32.add
      local.tee $l2
      i32.const 8
      i32.lt_u
      br_if $L0
    end
    local.get $l3
    f64.convert_i32_u
    f64.const 0x1p+3 (;=8;)
    f64.div)
  (memory $memory 1 3)
  (export "memory" (memory $memory))
  (export "run" (func $run)))
