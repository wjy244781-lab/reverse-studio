(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    (local $l2 i32)
    i32.const 12
    local.set $l2
    block $B0
      loop $L1
        local.get $p0
        local.get $p1
        i32.eq
        br_if $B0
        local.get $p0
        i32.const 1
        i32.const -1
        local.get $p0
        local.get $p1
        i32.lt_s
        select
        i32.add
        local.set $p0
        local.get $l2
        i32.const 1
        i32.sub
        local.tee $l2
        br_if $L1
      end
    end
    local.get $p0)
  (export "run" (func $run)))
