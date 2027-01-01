(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    (local $l2 i32)
    local.get $p0
    i32.const 7
    i32.and
    i32.const 97
    i32.add
    local.set $p0
    loop $L0
      local.get $l2
      i32.load8_u
      local.get $p0
      i32.eq
      if $I1
        local.get $l2
        return
      end
      local.get $l2
      i32.const 1
      i32.add
      local.tee $l2
      i32.const 8
      i32.lt_u
      br_if $L0
    end
    i32.const -1)
  (memory $memory 1 3)
  (export "memory" (memory $memory))
  (export "run" (func $run))
  (data $d0 (i32.const 0) "accdfaba"))
