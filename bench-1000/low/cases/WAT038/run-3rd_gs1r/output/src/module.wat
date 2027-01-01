(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    (local $l2 i32)
    global.get $cursor
    i32.load
    local.set $l2
    global.get $cursor
    local.get $p0
    i32.store
    global.get $cursor
    i32.const 4
    i32.add
    i32.const 15
    i32.and
    global.set $cursor
    local.get $l2)
  (memory $memory 1 3)
  (global $cursor (mut i32) (i32.const 0))
  (export "memory" (memory $memory))
  (export "cursor" (global $cursor))
  (export "run" (func $run)))
