(module
  (memory (export "memory") 1 3)
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    i32.const 0 local.get $x i32.store i32.const 4 local.get $y i32.store
    i32.const 2 i32.const 0 i32.const 8 memory.copy
    i32.const 3 i32.load align=1
  )
)
