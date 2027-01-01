(module
  (memory (export "memory") 1 3) (global $cursor (export "cursor") (mut i32) (i32.const 0))
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $previous i32)
    global.get $cursor i32.load local.set $previous
    global.get $cursor local.get $x i32.store
    global.get $cursor i32.const 4 i32.add i32.const 15 i32.and global.set $cursor
    local.get $previous
  )
)
