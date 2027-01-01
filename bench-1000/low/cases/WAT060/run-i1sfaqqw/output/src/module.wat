(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    (local $l2 i32) (local $l3 i32) (local $l4 i32) (local $l5 i32)
    i32.const 0
    local.get $p0
    i32.store
    i32.const 4
    local.get $p1
    i32.store
    loop $L0
      i32.const 0
      local.set $l3
      loop $L1
        i32.const 0
        local.set $l4
        i32.const 0
        local.set $l5
        loop $L2
          local.get $l5
          local.get $l2
          i32.const 2
          i32.mul
          local.get $l4
          i32.add
          i32.load8_s
          local.get $l4
          i32.const 2
          i32.mul
          local.get $l3
          i32.add
          i32.load8_s offset=4
          i32.mul
          i32.add
          local.set $l5
          local.get $l4
          i32.const 1
          i32.add
          local.tee $l4
          i32.const 2
          i32.lt_u
          br_if $L2
        end
        local.get $l2
        i32.const 2
        i32.mul
        local.get $l3
        i32.add
        i32.const 2
        i32.shl
        local.get $l5
        i32.store offset=16
        local.get $l3
        i32.const 1
        i32.add
        local.tee $l3
        i32.const 2
        i32.lt_u
        br_if $L1
      end
      local.get $l2
      i32.const 1
      i32.add
      local.tee $l2
      i32.const 2
      i32.lt_u
      br_if $L0
    end
    i32.const 16
    i32.load
    i32.const 28
    i32.load
    i32.add)
  (memory $memory 1 3)
  (export "memory" (memory $memory))
  (export "run" (func $run)))
