(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    (local $l2 i32)
    local.get $p0
    i32.const 255
    i32.and
    local.set $p0
    block $B0
      loop $L1
        local.get $p0
        i32.eqz
        br_if $B0
        local.get $l2
        local.get $p0
        i32.add
        local.set $l2
        local.get $p0
        i32.const 1
        i32.sub
        local.set $p0
        br $L1
      end
    end
    local.get $l2)
  (export "run" (func $run)))
