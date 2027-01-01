(module
  (memory (export "memory") 1 3)
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    i32.const 0 local.get $x local.get $y i32.const 31 i32.and memory.fill
    i32.const 0 i32.load
  )
)
