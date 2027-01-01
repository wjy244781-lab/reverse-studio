(module
  (memory (export "memory") 1 3)
  (func (export "run") (param $x i32) (param $y i32) (result i32 i32)
    local.get $x i32.const 1 i32.and memory.grow memory.size
  )
)
