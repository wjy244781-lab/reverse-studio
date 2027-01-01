(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    (local $l2 i32) (local $l3 i32) (local $l4 i32)
    i32.const 0
    local.get $p0
    i32.store
    i32.const 4
    local.get $p1
    i32.store
    i32.const 1
    local.set $l2
    loop $L0
      local.get $l2
      local.tee $l3
      i32.load8_u
      local.set $l4
      block $B1
        loop $L2
          local.get $l3
          i32.eqz
          br_if $B1
          local.get $l3
          i32.const 1
          i32.sub
          i32.load8_u
          local.get $l4
          i32.le_u
          br_if $B1
          local.get $l3
          local.get $l3
          i32.const 1
          i32.sub
          local.tee $l3
          i32.load8_u
          i32.store8
          br $L2
        end
      end
      local.get $l3
      local.get $l4
      i32.store8
      local.get $l2
      i32.const 1
      i32.add
      local.tee $l2
      i32.const 8
      i32.lt_u
      br_if $L0
    end
    i32.const 3
    i32.load8_u
    i32.const 4
    i32.load8_u
    i32.add
    i32.const 1
    i32.shr_u)
  (memory $memory 1 3)
  (export "memory" (memory $memory))
  (export "run" (func $run)))
