(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    (local $l2 i32) (local $l3 i32) (local $l4 i32)
    i32.const 65536
    local.set $l3
    block $B0
      loop $L1
        local.get $l3
        local.get $l2
        i32.sub
        i32.const 1
        i32.le_u
        br_if $B0
        local.get $l3
        local.get $l2
        i32.add
        i32.const 1
        i32.shr_u
        local.tee $l4
        local.get $l4
        i32.mul
        local.get $p0
        i32.le_u
        if $I2
          local.get $l4
          local.set $l2
        else
          local.get $l4
          local.set $l3
        end
        br $L1
      end
    end
    local.get $l2)
  (export "run" (func $run)))
